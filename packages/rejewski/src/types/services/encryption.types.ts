import type { TEncryptionKey } from "../keys.types";

export interface IEncryptionService {
  generateEncryptionKey(): Promise<TEncryptionKey>;
  seal(payload: Uint8Array, key: TEncryptionKey, additionalData?: Uint8Array): Promise<string>;
  open(serialized: string, key: TEncryptionKey, additionalData?: Uint8Array): Promise<Uint8Array>;
}
