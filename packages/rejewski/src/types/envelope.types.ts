import { Algorithm } from "./algorithm.types";

export interface IEnvelope {
  /** Base64url-encoded header metadata authenticated together with the payload. */
  protected: string;
  /** Base64url-encoded public nonce. */
  nonce: string;
  /** Base64url-encoded encrypted payload followed by its authentication tag. */
  ciphertext: string;
}

/** Password-derivation metadata; accepted costs are checked at runtime. */
export interface IVaultDerivation {
  algorithm: Algorithm.Argon2id13;
  /** Number of Argon2id passes, using libsodium's opslimit parameter. */
  opslimit: number;
  /** Memory limit in bytes. */
  memlimit: number;
  /** Base64url-encoded derivation salt. */
  salt: string;
}

/** Decoded cryptographic metadata; the codec owns its wire representation. */
export interface IProtectedHeader {
  format: string;
  version: number;
  algorithm: Algorithm.XChaCha20Poly1305Ietf;
  /** Null when the encryption key is supplied directly rather than derived. */
  derivation: IVaultDerivation | null;
}
