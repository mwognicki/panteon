import type { TSigningPrivateKey, TSigningPublicKey } from "@panteon/rejewski";
import { Algorithm, InvalidInputError, SigningService } from "@panteon/rejewski";
import { describe, expect, it } from "vitest";

import data from "../../tests/fixtures/payload.json";
import vector from "../../tests/fixtures/signing.json";
import { fromHex } from "../../tests/support/encoding";
import { signingPrivateKey, signingPublicKey } from "../../tests/support/key-fixtures";

describe("Signing messages and verifying their authorship", () => {
  const service = new SigningService();

  it("generates independent signing pairs with a 32-byte private seed and public key", async () => {
    const first = await service.generateSigningKeyPair();
    const second = await service.generateSigningKeyPair();
    for (const pair of [first, second]) {
      expect(pair.privateKey).toEqual({
        algorithm: Algorithm.Ed25519,
        role: "seed",
        bytes: expect.any(Uint8Array),
      });
      expect(pair.publicKey).toEqual({
        algorithm: Algorithm.Ed25519,
        role: "public",
        bytes: expect.any(Uint8Array),
      });
      expect(pair.privateKey.bytes).toHaveLength(32);
      expect(pair.publicKey.bytes).toHaveLength(32);
      const signature = await service.sign(Uint8Array.from(data.payload), pair.privateKey);
      await expect(
        service.verify(Uint8Array.from(data.payload), signature, pair.publicKey),
      ).resolves.toBe(true);
    }
    expect(first.privateKey.bytes).not.toEqual(second.privateKey.bytes);
    expect(first.publicKey.bytes).not.toEqual(second.publicKey.bytes);
    expect(first.privateKey.bytes).not.toEqual(first.publicKey.bytes);
  });

  it("signs binary messages with the agreed Ed25519 seed representation", async () => {
    await expect(service.sign(Uint8Array.from(data.payload), signingPrivateKey())).resolves.toEqual(
      fromHex(vector.signature),
    );
  });

  it("signs an empty message with the same deterministic Ed25519 result", async () => {
    await expect(service.sign(new Uint8Array(), signingPrivateKey())).resolves.toEqual(
      fromHex(vector.emptySignature),
    );
  });

  it("returns the same signature bytes on repeated calls without an initialization step", async () => {
    const results = await Promise.all(
      Array.from({ length: 3 }, async () =>
        new SigningService().sign(Uint8Array.from(data.payload), signingPrivateKey()),
      ),
    );
    for (const result of results) expect(result).toEqual(fromHex(vector.signature));
  });

  it("verifies a reference signature using public material alone", async () => {
    await expect(
      service.verify(Uint8Array.from(data.payload), fromHex(vector.signature), signingPublicKey()),
    ).resolves.toBe(true);
  });

  it("verifies an empty message using public material alone", async () => {
    await expect(
      service.verify(new Uint8Array(), fromHex(vector.emptySignature), signingPublicKey()),
    ).resolves.toBe(true);
  });

  it("returns false when the message differs from the signed bytes", async () => {
    await expect(
      service.verify(
        Uint8Array.from([...data.payload, 1]),
        fromHex(vector.signature),
        signingPublicKey(),
      ),
    ).resolves.toBe(false);
  });

  it("returns false for a well-formed signature whose bytes have changed", async () => {
    const signature = fromHex(vector.signature);
    signature[0] = (signature[0] ?? 0) ^ 1;
    await expect(
      service.verify(Uint8Array.from(data.payload), signature, signingPublicKey()),
    ).resolves.toBe(false);
  });

  it("returns false when a valid signature is checked against a different public key", async () => {
    const other = await service.generateSigningKeyPair();
    await expect(
      service.verify(Uint8Array.from(data.payload), fromHex(vector.signature), other.publicKey),
    ).resolves.toBe(false);
  });

  it.each([0, 63, 65])("rejects a signature of %i bytes as malformed input", async (length) => {
    await expect(
      service.verify(Uint8Array.from(data.payload), new Uint8Array(length), signingPublicKey()),
    ).rejects.toBeInstanceOf(InvalidInputError);
  });

  it.each([0, 31, 33, 64])(
    "rejects a private seed of %i bytes, including expanded secret keys",
    async (length) => {
      await expect(
        service.sign(Uint8Array.from(data.payload), {
          ...signingPrivateKey(),
          bytes: new Uint8Array(length),
        }),
      ).rejects.toBeInstanceOf(InvalidInputError);
    },
  );

  it.each([0, 31, 33])("rejects a public key of %i bytes", async (length) => {
    await expect(
      service.verify(Uint8Array.from(data.payload), fromHex(vector.signature), {
        ...signingPublicKey(),
        bytes: new Uint8Array(length),
      }),
    ).rejects.toBeInstanceOf(InvalidInputError);
  });

  it.each([
    ["public key", { ...signingPrivateKey(), role: "public" }],
    ["different algorithm", { ...signingPrivateKey(), algorithm: Algorithm.XChaCha20Poly1305Ietf }],
    ["plain array", { ...signingPrivateKey(), bytes: Array.from(signingPrivateKey().bytes) }],
    ["missing key", null],
  ])("rejects a %s passed as a private signing key at runtime", async (_name, key) => {
    await expect(
      service.sign(Uint8Array.from(data.payload), key as unknown as TSigningPrivateKey),
    ).rejects.toBeInstanceOf(InvalidInputError);
  });

  it.each([
    ["private seed", signingPrivateKey()],
    ["different algorithm", { ...signingPublicKey(), algorithm: Algorithm.Argon2id13 }],
    ["missing key", undefined],
  ])("rejects a %s passed as a verification key at runtime", async (_name, key) => {
    await expect(
      service.verify(
        Uint8Array.from(data.payload),
        fromHex(vector.signature),
        key as unknown as TSigningPublicKey,
      ),
    ).rejects.toBeInstanceOf(InvalidInputError);
  });

  it("rejects text passed in place of message bytes", async () => {
    await expect(
      service.sign("message" as unknown as Uint8Array, signingPrivateKey()),
    ).rejects.toBeInstanceOf(InvalidInputError);
    await expect(
      service.verify(
        "message" as unknown as Uint8Array,
        fromHex(vector.signature),
        signingPublicKey(),
      ),
    ).rejects.toBeInstanceOf(InvalidInputError);
  });

  it("rejects non-byte signatures even when their length looks correct", async () => {
    await expect(
      service.verify(
        Uint8Array.from(data.payload),
        Array.from(fromHex(vector.signature)) as unknown as Uint8Array,
        signingPublicKey(),
      ),
    ).rejects.toBeInstanceOf(InvalidInputError);
  });

  it("preserves caller-owned messages and signing material", async () => {
    const message = Uint8Array.from(data.payload);
    const privateKey = signingPrivateKey();
    const publicKey = signingPublicKey();
    const signature = await service.sign(message, privateKey);
    await service.verify(message, signature, publicKey);
    expect(message).toEqual(Uint8Array.from(data.payload));
    expect(privateKey).toEqual(signingPrivateKey());
    expect(publicKey).toEqual(signingPublicKey());
    expect(signature).toEqual(fromHex(vector.signature));
    signature.fill(0);
    await expect(service.sign(message, privateKey)).resolves.toEqual(fromHex(vector.signature));
  });
});
