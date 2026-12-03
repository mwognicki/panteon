import encryption from "../fixtures/encryption.json" with { type: "json" };
import data from "../fixtures/payload.json" with { type: "json" };
import signing from "../fixtures/signing.json" with { type: "json" };
import vault from "../fixtures/vault.json" with { type: "json" };
import { fromHex } from "./encoding.ts";
import { encryptionKey, signingPrivateKey, signingPublicKey } from "./key-fixtures.ts";

// Deterministic results can be compared byte for byte, unlike fresh random envelopes.
export async function referenceOutcomes(api: typeof import("@panteon/rejewski")) {
  const signatureService = new api.SigningService();
  const keyService = new api.KeySerializationService();
  const payload = Uint8Array.from(data.payload);
  const context = Uint8Array.from(data.aad);
  const key = encryptionKey();
  const serializedKey = await keyService.serializeKey(key);
  const restored = await keyService.parseKey(serializedKey);
  return {
    signature: Array.from(await signatureService.sign(payload, signingPrivateKey())),
    verified: await signatureService.verify(
      payload,
      fromHex(signing.signature),
      signingPublicKey(),
    ),
    keyDescriptor: JSON.parse(serializedKey) as unknown,
    key: { ...restored, bytes: Array.from(restored.bytes) },
    opened: Array.from(await new api.EncryptionService().open(encryption.sealed, key, context)),
    vaultOpened: Array.from(
      await new api.VaultService().openVault(vault.vault, Uint8Array.from(vault.secret), context),
    ),
  };
}

// Error class instances cannot cross RPC; compare their public names and verify's false result.
export async function failureOutcomes(api: typeof import("@panteon/rejewski")) {
  const signingService = new api.SigningService();
  const encryptionService = new api.EncryptionService();
  const payload = Uint8Array.from(data.payload);
  const signature = fromHex(signing.signature);
  const nameOfFailure = async (operation: Promise<unknown>) => {
    try {
      await operation;
      return "unexpected success";
    } catch (error) {
      return error instanceof Error ? error.name : "non-error rejection";
    }
  };
  return {
    invalidSignature: await signingService.verify(
      Uint8Array.from([...data.payload, 1]),
      signature,
      signingPublicKey(),
    ),
    malformedSignature: await nameOfFailure(
      signingService.verify(payload, new Uint8Array(63), signingPublicKey()),
    ),
    malformedKey: await nameOfFailure(new api.KeySerializationService().parseKey("{")),
    wrongContext: await nameOfFailure(
      encryptionService.open(encryption.sealed, encryptionKey(), new Uint8Array()),
    ),
    wrongSecret: await nameOfFailure(
      new api.VaultService().openVault(vault.vault, Uint8Array.of(1), Uint8Array.from(data.aad)),
    ),
  };
}
