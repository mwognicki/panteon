import { NotImplementedError } from "../errors/not-implemented.error";
import type { IEncryptionService, TEncryptionKey } from "../types";

export class EncryptionService implements IEncryptionService {
  async generateEncryptionKey(): Promise<TEncryptionKey> {
    return Promise.reject(new NotImplementedError("generateEncryptionKey"));
  }

  async seal(
    _payload: Uint8Array,
    _key: TEncryptionKey,
    _additionalData?: Uint8Array,
  ): Promise<string> {
    return Promise.reject(new NotImplementedError("seal"));
  }

  async open(
    _serialized: string,
    _key: TEncryptionKey,
    _additionalData?: Uint8Array,
  ): Promise<Uint8Array> {
    return Promise.reject(new NotImplementedError("open"));
  }
}
