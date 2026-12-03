import data from "../fixtures/payload.json" with { type: "json" };
import vault from "../fixtures/vault.json" with { type: "json" };

// Run identical calls against the browser ESM exports and real Node CommonJS exports.
export async function produceArtifacts(api: typeof import("@panteon/rejewski")) {
  const signing = new api.SigningService();
  const encryption = new api.EncryptionService();
  const serialization = new api.KeySerializationService();
  const vaultService = new api.VaultService();
  const pair = await signing.generateSigningKeyPair();
  const key = await encryption.generateEncryptionKey();
  const payload = Uint8Array.from(data.payload);
  const context = Uint8Array.from(data.aad);
  return {
    publicKey: await serialization.serializeKey(pair.publicKey),
    signature: Array.from(await signing.sign(payload, pair.privateKey)),
    encryptionKey: await serialization.serializeKey(key),
    sealed: await encryption.seal(payload, key, context),
    vault: await vaultService.sealVault(payload, Uint8Array.from(vault.secret), context),
  };
}

export async function consumeArtifacts(
  api: typeof import("@panteon/rejewski"),
  artifacts: Awaited<ReturnType<typeof produceArtifacts>>,
) {
  const serialization = new api.KeySerializationService();
  const publicKey = await serialization.parseKey(artifacts.publicKey);
  const key = await serialization.parseKey(artifacts.encryptionKey);
  // Narrow the real public key contract before calling signature verification.
  if (publicKey.role !== "public" || key.role !== "symmetric")
    throw new Error("Unexpected serialized key roles");
  const context = Uint8Array.from(data.aad);
  return {
    verified: await new api.SigningService().verify(
      Uint8Array.from(data.payload),
      Uint8Array.from(artifacts.signature),
      publicKey,
    ),
    opened: Array.from(await new api.EncryptionService().open(artifacts.sealed, key, context)),
    vaultOpened: Array.from(
      await new api.VaultService().openVault(
        artifacts.vault,
        Uint8Array.from(vault.secret),
        context,
      ),
    ),
  };
}
