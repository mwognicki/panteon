import type { Algorithm } from "./algorithm.types";

export interface ISigningPublicKey {
  algorithm: Algorithm.Ed25519;
  role: "public";
  bytes: Uint8Array;
}

export interface ISigningPrivateKey {
  algorithm: Algorithm.Ed25519;
  role: "seed";
  bytes: Uint8Array;
}

export interface IEncryptionKey {
  algorithm: Algorithm.XChaCha20Poly1305Ietf;
  role: "symmetric";
  bytes: Uint8Array;
}

export interface ISigningKeyPair {
  publicKey: ISigningPublicKey;
  privateKey: ISigningPrivateKey;
}

export type TKey = ISigningPublicKey | ISigningPrivateKey | IEncryptionKey;
