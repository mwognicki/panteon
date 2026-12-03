import { InvalidInputError } from "../errors/invalid-input.error";
import sodium, { SODIUM_READY } from "../sodium";
import type { IKeySerializationService, TKey } from "../types";
import { Algorithm } from "../types";

const KEY_FIELDS = ["format", "version", "algorithm", "role", "material"];

function assertKey(key: unknown): asserts key is TKey {
  if (
    typeof key !== "object" ||
    key === null ||
    !("algorithm" in key) ||
    !("role" in key) ||
    !("bytes" in key) ||
    !(key.bytes instanceof Uint8Array) ||
    key.bytes.length !== 32 ||
    !(
      (key.algorithm === Algorithm.Ed25519 && (key.role === "public" || key.role === "seed")) ||
      (key.algorithm === Algorithm.XChaCha20Poly1305Ietf && key.role === "symmetric")
    )
  ) {
    throw new InvalidInputError("Invalid key algorithm, role or bytes");
  }
}

export class KeySerializationService implements IKeySerializationService {
  async serializeKey(key: TKey): Promise<string> {
    await SODIUM_READY;
    assertKey(key);
    return JSON.stringify({
      format: "rejewski.key",
      version: 1,
      algorithm: key.algorithm,
      role: key.role,
      material: sodium.to_base64(key.bytes, sodium.base64_variants.URLSAFE_NO_PADDING),
    });
  }

  async parseKey(serialized: string): Promise<TKey> {
    await SODIUM_READY;
    if (typeof serialized !== "string") {
      throw new InvalidInputError("Expected a serialized key string");
    }

    let descriptor: unknown;
    try {
      descriptor = JSON.parse(serialized);
    } catch {
      throw new InvalidInputError("Invalid key JSON");
    }
    if (
      typeof descriptor !== "object" ||
      descriptor === null ||
      Array.isArray(descriptor) ||
      Object.keys(descriptor).length !== KEY_FIELDS.length ||
      !KEY_FIELDS.every((field) => Object.hasOwn(descriptor, field)) ||
      !("format" in descriptor) ||
      descriptor.format !== "rejewski.key" ||
      !("version" in descriptor) ||
      descriptor.version !== 1 ||
      !("material" in descriptor) ||
      typeof descriptor.material !== "string" ||
      !/^[A-Za-z0-9_-]{43}$/.test(descriptor.material)
    ) {
      throw new InvalidInputError("Invalid key descriptor");
    }

    // A 32-byte value has only four significant bits in its final base64url character.
    if (!"AEIMQUYcgkosw048".includes(descriptor.material.slice(-1))) {
      throw new InvalidInputError("Noncanonical key material");
    }
    const key = {
      algorithm: "algorithm" in descriptor ? descriptor.algorithm : undefined,
      role: "role" in descriptor ? descriptor.role : undefined,
      bytes: sodium.from_base64(descriptor.material, sodium.base64_variants.URLSAFE_NO_PADDING),
    };
    assertKey(key);
    return key;
  }
}
