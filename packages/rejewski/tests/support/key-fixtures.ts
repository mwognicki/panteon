import type { TEncryptionKey, TSigningPrivateKey, TSigningPublicKey } from "@panteon/rejewski";
import { Algorithm } from "@panteon/rejewski";

import encryption from "../fixtures/encryption.json" with { type: "json" };
import signing from "../fixtures/signing.json" with { type: "json" };
import { fromHex } from "./encoding.ts";

// Each call returns owned bytes, so mutation checks cannot contaminate another case.
export const signingPrivateKey = (): TSigningPrivateKey => ({
  algorithm: Algorithm.Ed25519,
  role: "seed",
  bytes: fromHex(signing.seed),
});

export const signingPublicKey = (): TSigningPublicKey => ({
  algorithm: Algorithm.Ed25519,
  role: "public",
  bytes: fromHex(signing.publicKey),
});

export const encryptionKey = (): TEncryptionKey => ({
  algorithm: Algorithm.XChaCha20Poly1305Ietf,
  role: "symmetric",
  bytes: fromHex(encryption.key),
});
