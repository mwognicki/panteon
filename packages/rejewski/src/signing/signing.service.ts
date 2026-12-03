import { NotImplementedError } from "../errors/not-implemented.error";
import type {
  ISigningKeyPair,
  ISigningService,
  TSigningPrivateKey,
  TSigningPublicKey,
} from "../types";

export class SigningService implements ISigningService {
  generateSigningKeyPair(): Promise<ISigningKeyPair> {
    return Promise.reject(new NotImplementedError("generateSigningKeyPair"));
  }

  sign(_message: Uint8Array, _privateKey: TSigningPrivateKey): Promise<Uint8Array> {
    return Promise.reject(new NotImplementedError("sign"));
  }

  verify(
    _message: Uint8Array,
    _signature: Uint8Array,
    _publicKey: TSigningPublicKey,
  ): Promise<boolean> {
    return Promise.reject(new NotImplementedError("verify"));
  }
}
