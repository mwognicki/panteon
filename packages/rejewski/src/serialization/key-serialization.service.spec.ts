import type { TKey } from "@panteon/rejewski";
import { Algorithm, InvalidInputError, KeySerializationService } from "@panteon/rejewski";
import { describe, expect, it } from "vitest";

import { base64url } from "../../tests/support/encoding";
import {
  encryptionKey,
  signingPrivateKey,
  signingPublicKey,
} from "../../tests/support/key-fixtures";

describe("Storing and restoring keys without changing their meaning", () => {
  const service = new KeySerializationService();
  const keys = [
    { name: "public signing key", create: signingPublicKey },
    { name: "private signing seed", create: signingPrivateKey },
    { name: "symmetric encryption key", create: encryptionKey },
  ];

  it.each(keys)(
    "serializes a $name with explicit format, version, algorithm and role",
    async ({ create }) => {
      const key = create();
      const serialized = await service.serializeKey(key);
      expect(JSON.parse(serialized)).toEqual({
        format: "rejewski.key",
        version: 1,
        algorithm: key.algorithm,
        role: key.role,
        material: base64url(key.bytes),
      });
      expect(key).toEqual(create());
    },
  );

  it.each(keys)(
    "restores a reference $name using only its serialized descriptor",
    async ({ create }) => {
      const key = create();
      const descriptor = JSON.stringify({
        format: "rejewski.key",
        version: 1,
        algorithm: key.algorithm,
        role: key.role,
        material: base64url(key.bytes),
      });
      await expect(service.parseKey(descriptor)).resolves.toEqual(key);
    },
  );

  it.each(keys)("round-trips a $name with independent, caller-owned bytes", async ({ create }) => {
    const key = create();
    const serialized = await service.serializeKey(key);
    const first = await service.parseKey(serialized);
    const second = await service.parseKey(serialized);
    expect(first).toEqual(key);
    expect(second).toEqual(key);
    first.bytes.fill(0);
    expect(second).toEqual(create());
    expect(key).toEqual(create());
    await expect(service.parseKey(serialized)).resolves.toEqual(create());
  });

  const descriptor = {
    algorithm: Algorithm.Ed25519,
    format: "rejewski.key",
    material: base64url(signingPrivateKey().bytes),
    role: "seed",
    version: 1,
  };

  it.each([
    ["different format", { ...descriptor, format: "other.key" }],
    ["unsupported version", { ...descriptor, version: 2 }],
    ["string version", { ...descriptor, version: "1" }],
    ["unsupported algorithm", { ...descriptor, algorithm: "unknown" }],
    ["derivation algorithm used as a key", { ...descriptor, algorithm: Algorithm.Argon2id13 }],
    ["symmetric role for a signing key", { ...descriptor, role: "symmetric" }],
    [
      "seed role for an encryption key",
      { ...descriptor, algorithm: Algorithm.XChaCha20Poly1305Ietf },
    ],
    ["unknown role", { ...descriptor, role: "private" }],
    ["extra field", { ...descriptor, extra: true }],
    ["missing field", { ...descriptor, role: undefined }],
    ["padded base64url", { ...descriptor, material: descriptor.material + "=" }],
    ["whitespace in base64url", { ...descriptor, material: " " + descriptor.material }],
    ["standard base64 alphabet", { ...descriptor, material: "+" + descriptor.material.slice(1) }],
    [
      "noncanonical trailing bits",
      { ...descriptor, material: descriptor.material.slice(0, -1) + "B" },
    ],
    ["empty material", { ...descriptor, material: "" }],
    ["31-byte material", { ...descriptor, material: base64url(new Uint8Array(31)) }],
    ["33-byte material", { ...descriptor, material: base64url(new Uint8Array(33)) }],
    ["expanded secret key", { ...descriptor, material: base64url(new Uint8Array(64)) }],
    ["non-string material", { ...descriptor, material: [1, 2, 3] }],
    ["array descriptor", []],
    ["null descriptor", null],
  ])("rejects a descriptor with %s", async (_name, value) => {
    await expect(service.parseKey(JSON.stringify(value))).rejects.toBeInstanceOf(InvalidInputError);
  });

  it.each(["", "{", "not JSON"])("rejects malformed descriptor text %j", async (serialized) => {
    await expect(service.parseKey(serialized)).rejects.toBeInstanceOf(InvalidInputError);
  });

  it.each(keys)("validates $name lengths before serialization", async ({ create }) => {
    for (const length of [0, 31, 33, 64]) {
      await expect(
        service.serializeKey({ ...create(), bytes: new Uint8Array(length) }),
      ).rejects.toBeInstanceOf(InvalidInputError);
    }
  });

  it.each([
    ["unsupported algorithm", { ...signingPrivateKey(), algorithm: "other" }],
    ["wrong role", { ...signingPrivateKey(), role: "symmetric" }],
    ["non-byte material", { ...encryptionKey(), bytes: [1, 2, 3] }],
    ["absent key", null],
  ])("rejects runtime key input with %s before serialization", async (_name, key) => {
    await expect(service.serializeKey(key as unknown as TKey)).rejects.toBeInstanceOf(
      InvalidInputError,
    );
  });

  it("rejects a non-string descriptor at the runtime boundary", async () => {
    await expect(service.parseKey(descriptor as unknown as string)).rejects.toBeInstanceOf(
      InvalidInputError,
    );
  });
});
