import type { ISigningKeyPair, TSigningPrivateKey, TSigningPublicKey } from "../keys.types";

export interface ISigningService {
  generateSigningKeyPair(): Promise<ISigningKeyPair>;
  sign(message: Uint8Array, privateKey: TSigningPrivateKey): Promise<Uint8Array>;
  verify(
    message: Uint8Array,
    signature: Uint8Array,
    publicKey: TSigningPublicKey,
  ): Promise<boolean>;
}
