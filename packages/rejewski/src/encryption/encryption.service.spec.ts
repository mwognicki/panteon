import type { TEncryptionKey } from "@panteon/rejewski";
import { Algorithm, EncryptionService, InvalidInputError } from "@panteon/rejewski";
import { describe, expect, it } from "vitest";

import vector from "../../tests/fixtures/encryption.json";
import data from "../../tests/fixtures/payload.json";
import vault from "../../tests/fixtures/vault.json";
import { expectAuthenticationFailure } from "../../tests/support/authentication";
import { base64url, unbase64url } from "../../tests/support/encoding";
import {
  readEnvelope,
  readHeader,
  reencodeHeader,
  tamperEnvelope,
} from "../../tests/support/envelope";
import { describeEnvelopeValidation } from "../../tests/support/envelope-validation";
import { encryptionKey, signingPrivateKey } from "../../tests/support/key-fixtures";

describe("Encrypting opaque bytes with a supplied key", () => {
  const service = new EncryptionService();
  const payload = () => Uint8Array.from(data.payload);
  const context = () => Uint8Array.from(data.aad);

  it("generates fresh independent 32-byte symmetric keys", async () => {
    const first = await service.generateEncryptionKey();
    const second = await service.generateEncryptionKey();
    for (const key of [first, second]) {
      expect(key).toEqual({
        algorithm: Algorithm.XChaCha20Poly1305Ietf,
        role: "symmetric",
        bytes: expect.any(Uint8Array),
      });
      expect(key.bytes).toHaveLength(32);
    }
    expect(first.bytes).not.toEqual(second.bytes);
    const retained = second.bytes.slice();
    first.bytes.fill(0);
    expect(second.bytes).toEqual(retained);
  });

  it("opens the reference ciphertext with the exact caller-supplied context", async () => {
    await expect(service.open(vector.sealed, encryptionKey(), context())).resolves.toEqual(
      payload(),
    );
  });

  it("opens an envelope with omitted or explicitly empty context identically", async () => {
    await expect(service.open(vector.sealedNoAad, encryptionKey())).resolves.toEqual(payload());
    await expect(
      service.open(vector.sealedNoAad, encryptionKey(), new Uint8Array()),
    ).resolves.toEqual(payload());
  });

  it("opens a reference envelope containing zero payload bytes", async () => {
    await expect(service.open(vector.sealedEmpty, encryptionKey())).resolves.toEqual(
      new Uint8Array(),
    );
  });

  it("seals binary payloads in the minimal authenticated envelope", async () => {
    const serialized = await service.seal(payload(), encryptionKey(), context());
    const envelope = readEnvelope(serialized);
    expect(envelope).toEqual({
      secured: expect.any(String),
      nonce: expect.any(String),
      ciphertext: expect.any(String),
    });
    expect(readHeader(serialized)).toEqual([
      "rejewski.envelope",
      1,
      Algorithm.XChaCha20Poly1305Ietf,
      null,
    ]);
    expect(unbase64url(envelope.nonce)).toHaveLength(24);
    expect(unbase64url(envelope.ciphertext)).toHaveLength(data.payload.length + 16);
    for (const field of [envelope.secured, envelope.nonce, envelope.ciphertext])
      expect(base64url(unbase64url(field))).toBe(field);
    await expect(service.open(serialized, encryptionKey(), context())).resolves.toEqual(payload());
  });

  it("seals and opens an empty payload without imposing an application schema", async () => {
    const serialized = await service.seal(new Uint8Array(), encryptionKey());
    expect(unbase64url(readEnvelope(serialized).ciphertext)).toHaveLength(16);
    await expect(service.open(serialized, encryptionKey(), new Uint8Array())).resolves.toEqual(
      new Uint8Array(),
    );
  });

  it("treats omitted context as empty context when sealing", async () => {
    const serialized = await service.seal(payload(), encryptionKey(), new Uint8Array());
    await expect(service.open(serialized, encryptionKey())).resolves.toEqual(payload());
  });

  it("uses a fresh 24-byte nonce for repeated sealing with the same key", async () => {
    const envelopes = await Promise.all(
      Array.from({ length: 3 }, async () =>
        new EncryptionService().seal(payload(), encryptionKey(), context()),
      ),
    );
    const nonces = envelopes.map((serialized) => readEnvelope(serialized).nonce);
    expect(new Set(nonces).size).toBe(envelopes.length);
    for (const serialized of envelopes)
      await expect(service.open(serialized, encryptionKey(), context())).resolves.toEqual(
        payload(),
      );
  });

  it("fails authentication with a different well-formed key", async () => {
    const wrongKey = encryptionKey();
    wrongKey.bytes[0] = (wrongKey.bytes[0] ?? 0) ^ 1;
    await expectAuthenticationFailure(
      service.open(vector.sealed, wrongKey, context()),
      payload(),
      wrongKey.bytes,
    );
  });

  it.each(["changed", "missing"])("fails authentication when context is %s", async (kind) => {
    const aad = kind === "changed" ? Uint8Array.from([...data.aad, 1]) : undefined;
    await expectAuthenticationFailure(
      service.open(vector.sealed, encryptionKey(), aad),
      payload(),
      encryptionKey().bytes,
    );
  });

  it.each(["nonce", "ciphertext"] as const)(
    "fails authentication when %s is altered",
    async (field) => {
      await expectAuthenticationFailure(
        service.open(tamperEnvelope(vector.sealed, field), encryptionKey(), context()),
        payload(),
        encryptionKey().bytes,
      );
    },
  );

  it("authenticates the exact encoded metadata rather than a reconstructed header", async () => {
    await expectAuthenticationFailure(
      service.open(reencodeHeader(vector.sealed), encryptionKey(), context()),
      payload(),
      encryptionKey().bytes,
    );
  });

  it("rejects vault-derived envelopes rather than treating them as supplied-key envelopes", async () => {
    await expect(service.open(vault.vault, encryptionKey(), context())).rejects.toBeInstanceOf(
      InvalidInputError,
    );
  });

  it.each([0, 31, 33])(
    "rejects %i-byte encryption keys when sealing and opening",
    async (length) => {
      const key = { ...encryptionKey(), bytes: new Uint8Array(length) };
      await expect(service.seal(payload(), key)).rejects.toBeInstanceOf(InvalidInputError);
      await expect(service.open(vector.sealed, key, context())).rejects.toBeInstanceOf(
        InvalidInputError,
      );
    },
  );

  it.each([
    ["signing key", signingPrivateKey()],
    ["wrong role", { ...encryptionKey(), role: "seed" }],
    ["unsupported algorithm", { ...encryptionKey(), algorithm: "other" }],
    ["plain-array bytes", { ...encryptionKey(), bytes: Array.from(encryptionKey().bytes) }],
    ["absent key", null],
  ])("rejects a %s at the untyped encryption boundary", async (_name, key) => {
    await expect(service.seal(payload(), key as unknown as TEncryptionKey)).rejects.toBeInstanceOf(
      InvalidInputError,
    );
    await expect(
      service.open(vector.sealed, key as unknown as TEncryptionKey, context()),
    ).rejects.toBeInstanceOf(InvalidInputError);
  });

  it("requires payload and authenticated context to be byte arrays", async () => {
    await expect(
      service.seal("payload" as unknown as Uint8Array, encryptionKey()),
    ).rejects.toBeInstanceOf(InvalidInputError);
    await expect(
      service.seal(payload(), encryptionKey(), "context" as unknown as Uint8Array),
    ).rejects.toBeInstanceOf(InvalidInputError);
    await expect(
      service.open(vector.sealed, encryptionKey(), "context" as unknown as Uint8Array),
    ).rejects.toBeInstanceOf(InvalidInputError);
  });

  it("preserves caller buffers and returns independent plaintext buffers", async () => {
    const message = payload();
    const aad = context();
    const key = encryptionKey();
    const serialized = await service.seal(message, key, aad);
    const first = await service.open(serialized, key, aad);
    first.fill(0);
    await expect(service.open(serialized, key, aad)).resolves.toEqual(payload());
    await expectAuthenticationFailure(
      service.open(vector.sealed, key, Uint8Array.of(1)),
      message,
      key.bytes,
    );
    expect(message).toEqual(payload());
    expect(aad).toEqual(context());
    expect(key).toEqual(encryptionKey());
  });

  describeEnvelopeValidation(vector.sealed, async (serialized) =>
    service.open(serialized, encryptionKey(), context()),
  );
});
