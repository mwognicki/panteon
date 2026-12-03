import { AuthenticationError } from "../errors/authentication.error";
import { InvalidInputError } from "../errors/invalid-input.error";
import sodium, { SODIUM_READY } from "../sodium";
import type { IEncryptionService, TEncryptionKey } from "../types";
import { Algorithm } from "../types";
import {
  decodeEnvelope,
  encodeEnvelope,
  encodeSuppliedKeyHeader,
  frameAdditionalData,
} from "./envelope";

function assertBytes(bytes: unknown): asserts bytes is Uint8Array {
  if (!(bytes instanceof Uint8Array)) {
    throw new InvalidInputError("Expected byte array");
  }
}

function assertEncryptionKey(key: unknown): asserts key is TEncryptionKey {
  if (
    typeof key !== "object" ||
    key === null ||
    Array.isArray(key) ||
    !("algorithm" in key) ||
    key.algorithm !== Algorithm.XChaCha20Poly1305Ietf ||
    !("role" in key) ||
    key.role !== "symmetric" ||
    !("bytes" in key) ||
    !(key.bytes instanceof Uint8Array) ||
    key.bytes.length !== 32
  ) {
    throw new InvalidInputError("Invalid encryption key algorithm, role or bytes");
  }
}

export class EncryptionService implements IEncryptionService {
  async generateEncryptionKey(): Promise<TEncryptionKey> {
    await SODIUM_READY;
    return {
      algorithm: Algorithm.XChaCha20Poly1305Ietf,
      role: "symmetric",
      bytes: sodium.crypto_aead_xchacha20poly1305_ietf_keygen(),
    };
  }

  async seal(
    payload: Uint8Array,
    key: TEncryptionKey,
    additionalData: Uint8Array = new Uint8Array(),
  ): Promise<string> {
    await SODIUM_READY;
    assertBytes(payload);
    assertBytes(additionalData);
    assertEncryptionKey(key);
    const secured = encodeSuppliedKeyHeader();
    const aad = frameAdditionalData(secured, additionalData);
    const nonce = sodium.randombytes_buf(sodium.crypto_aead_xchacha20poly1305_ietf_NPUBBYTES);
    const ciphertext = sodium.crypto_aead_xchacha20poly1305_ietf_encrypt(
      payload,
      aad,
      null,
      nonce,
      key.bytes,
    );
    return encodeEnvelope(secured, nonce, ciphertext);
  }

  async open(
    serialized: string,
    key: TEncryptionKey,
    additionalData: Uint8Array = new Uint8Array(),
  ): Promise<Uint8Array> {
    await SODIUM_READY;
    assertBytes(additionalData);
    assertEncryptionKey(key);
    const { secured, nonce, ciphertext } = decodeEnvelope(serialized);
    const aad = frameAdditionalData(secured, additionalData);
    try {
      return sodium.crypto_aead_xchacha20poly1305_ietf_decrypt(
        null,
        ciphertext,
        aad,
        nonce,
        key.bytes,
      );
    } catch (error) {
      // Sodium 0.8.4 has no typed authentication error. Preserve every other failure.
      if (
        error instanceof Error &&
        error.constructor === Error &&
        error.message === "ciphertext cannot be decrypted using that key"
      ) {
        throw new AuthenticationError();
      }
      throw error;
    }
  }
}
