import { NotImplementedError } from "../errors/not-implemented.error";
import type { IVaultService } from "../types";

export class VaultService implements IVaultService {
  async sealVault(
    _payload: Uint8Array,
    _secret: Uint8Array,
    _additionalData?: Uint8Array,
  ): Promise<string> {
    return Promise.reject(new NotImplementedError("sealVault"));
  }

  async openVault(
    _serialized: string,
    _secret: Uint8Array,
    _additionalData?: Uint8Array,
  ): Promise<Uint8Array> {
    return Promise.reject(new NotImplementedError("openVault"));
  }
}
