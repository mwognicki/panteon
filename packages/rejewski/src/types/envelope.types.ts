import type { Algorithm } from "./algorithm.types";

export interface IEnvelope {
  protected: string;
  nonce: string;
  ciphertext: string;
}

export type TVaultDerivation = [Algorithm.Argon2id13, 3, 67108864, string];

export type TProtectedHeader = [
  "rejewski.envelope",
  1,
  Algorithm.XChaCha20Poly1305Ietf,
  TVaultDerivation | null,
];
