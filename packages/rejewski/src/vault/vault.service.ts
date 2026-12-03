import {
  assertBytes,
  createVaultDerivation,
  decodeEnvelope,
  decryptPayload,
  encodeEnvelope,
  encodeHeader,
  frameAdditionalData,
} from "../encryption/envelope";
import { InvalidInputError } from "../errors/invalid-input.error";
import sodium, { SODIUM_READY } from "../sodium";
import type { IVaultService } from "../types";

export class VaultService implements IVaultService {
  async sealVault(
    payload: Uint8Array,
    secret: Uint8Array,
    additionalData: Uint8Array = new Uint8Array(),
  ): Promise<string> {
    await SODIUM_READY;
    assertBytes(payload);
    assertBytes(secret);
    assertBytes(additionalData);
    const salt = sodium.randombytes_buf(16);
    const derivation = createVaultDerivation(salt);
    const secured = encodeHeader(derivation);
    const aad = frameAdditionalData(secured, additionalData);
    const nonce = sodium.randombytes_buf(sodium.crypto_aead_xchacha20poly1305_ietf_NPUBBYTES);
    const key = sodium.crypto_pwhash(
      32,
      secret,
      salt,
      derivation.opslimit,
      derivation.memlimit,
      sodium.crypto_pwhash_ALG_ARGON2ID13,
    );
    try {
      const ciphertext = sodium.crypto_aead_xchacha20poly1305_ietf_encrypt(
        payload,
        aad,
        null,
        nonce,
        key,
      );
      return encodeEnvelope(secured, nonce, ciphertext);
    } finally {
      sodium.memzero(key);
    }
  }

  async openVault(
    serialized: string,
    secret: Uint8Array,
    additionalData: Uint8Array = new Uint8Array(),
  ): Promise<Uint8Array> {
    await SODIUM_READY;
    assertBytes(secret);
    assertBytes(additionalData);
    const { secured, nonce, ciphertext, derivation } = decodeEnvelope(serialized);
    if (derivation === null) {
      throw new InvalidInputError("Expected vault derivation");
    }
    const salt = sodium.from_base64(derivation.salt, sodium.base64_variants.URLSAFE_NO_PADDING);
    const aad = frameAdditionalData(secured, additionalData);
    const key = sodium.crypto_pwhash(
      32,
      secret,
      salt,
      derivation.opslimit,
      derivation.memlimit,
      sodium.crypto_pwhash_ALG_ARGON2ID13,
    );
    try {
      return decryptPayload(ciphertext, aad, nonce, key);
    } finally {
      sodium.memzero(key);
    }
  }
}
