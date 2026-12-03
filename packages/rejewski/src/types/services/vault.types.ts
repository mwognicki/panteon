export interface IVaultService {
  sealVault(payload: Uint8Array, secret: Uint8Array, additionalData?: Uint8Array): Promise<string>;
  openVault(
    serialized: string,
    secret: Uint8Array,
    additionalData?: Uint8Array,
  ): Promise<Uint8Array>;
}
