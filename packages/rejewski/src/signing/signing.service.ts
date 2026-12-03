import { InvalidInputError } from "../errors/invalid-input.error";
import sodium, { SODIUM_READY } from "../sodium";
import type {
  ISigningKeyPair,
  ISigningService,
  TSigningPrivateKey,
  TSigningPublicKey,
} from "../types";
import { Algorithm } from "../types";

function assertBytes(bytes: unknown, length?: number): asserts bytes is Uint8Array {
  if (!(bytes instanceof Uint8Array) || (length !== undefined && bytes.length !== length)) {
    throw new InvalidInputError("Invalid bytes or byte length");
  }
}

function assertSigningKey(
  key: unknown,
  role: "seed" | "public",
): asserts key is TSigningPrivateKey | TSigningPublicKey {
  if (
    typeof key !== "object" ||
    key === null ||
    Array.isArray(key) ||
    !("algorithm" in key) ||
    key.algorithm !== Algorithm.Ed25519 ||
    !("role" in key) ||
    key.role !== role ||
    !("bytes" in key)
  ) {
    throw new InvalidInputError("Invalid signing key algorithm or role");
  }
  assertBytes(key.bytes, 32);
}

export class SigningService implements ISigningService {
  async generateSigningKeyPair(): Promise<ISigningKeyPair> {
    await SODIUM_READY;
    const seed = sodium.randombytes_buf(sodium.crypto_sign_SEEDBYTES);
    const pair = sodium.crypto_sign_seed_keypair(seed);
    try {
      return {
        privateKey: { algorithm: Algorithm.Ed25519, role: "seed", bytes: seed },
        publicKey: { algorithm: Algorithm.Ed25519, role: "public", bytes: pair.publicKey },
      };
    } finally {
      sodium.memzero(pair.privateKey);
    }
  }

  async sign(message: Uint8Array, privateKey: TSigningPrivateKey): Promise<Uint8Array> {
    await SODIUM_READY;
    assertBytes(message);
    assertSigningKey(privateKey, "seed");
    const pair = sodium.crypto_sign_seed_keypair(privateKey.bytes);
    try {
      return sodium.crypto_sign_detached(message, pair.privateKey);
    } finally {
      sodium.memzero(pair.privateKey);
    }
  }

  async verify(
    message: Uint8Array,
    signature: Uint8Array,
    publicKey: TSigningPublicKey,
  ): Promise<boolean> {
    await SODIUM_READY;
    assertBytes(message);
    assertBytes(signature, sodium.crypto_sign_BYTES);
    assertSigningKey(publicKey, "public");
    return sodium.crypto_sign_verify_detached(signature, message, publicKey.bytes);
  }
}
