import { Algorithm } from "./algorithm.types";

export interface IKey {
  algorithm: Algorithm;
  role: string;
  bytes: Uint8Array;
}

export type TSigningPublicKey = IKey & {
  algorithm: Algorithm.Ed25519;
  role: "public";
};

export type TSigningPrivateKey = IKey & {
  algorithm: Algorithm.Ed25519;
  role: "seed";
};

export type TEncryptionKey = IKey & {
  algorithm: Algorithm.XChaCha20Poly1305Ietf;
  role: "symmetric";
};

export interface ISigningKeyPair {
  publicKey: TSigningPublicKey;
  privateKey: TSigningPrivateKey;
}

export type TKey = TSigningPublicKey | TSigningPrivateKey | TEncryptionKey;
