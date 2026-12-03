import * as api from "@panteon/rejewski";
import { describe, expect, it } from "vitest";
import { commands } from "vitest/browser";

import data from "../fixtures/payload.json";
import signing from "../fixtures/signing.json";
import { base64url, fromHex } from "../support/encoding";
import { consumeArtifacts, produceArtifacts } from "../support/interchange";
import { encryptionKey } from "../support/key-fixtures";
import { failureOutcomes, referenceOutcomes } from "../support/reference-outcomes";

describe("Sharing signed and encrypted data between Node.js and browsers", () => {
  const expected = { verified: true, opened: data.payload, vaultOpened: data.payload };

  it("lets the browser verify signatures and decrypt envelopes and vaults created in Node.js", async () => {
    const artifacts = await commands.produceNodeArtifacts();
    expect(await consumeArtifacts(api, artifacts)).toEqual(expected);
  });

  it("lets Node.js verify signatures and decrypt envelopes and vaults created in the browser", async () => {
    const artifacts = await produceArtifacts(api);
    expect(await commands.consumeBrowserArtifacts(artifacts)).toEqual(expected);
  });

  it("returns identical reference signatures, keys and plaintext in Node.js and the browser", async () => {
    const browser = await referenceOutcomes(api);
    const node = await commands.referenceNodeOutcomes();
    const key = encryptionKey();
    expect(browser).toEqual({
      signature: Array.from(fromHex(signing.signature)),
      verified: true,
      keyDescriptor: {
        format: "rejewski.key",
        version: 1,
        algorithm: key.algorithm,
        role: key.role,
        material: base64url(key.bytes),
      },
      key: { ...key, bytes: Array.from(key.bytes) },
      opened: data.payload,
      vaultOpened: data.payload,
    });
    expect(node).toEqual(browser);
  });

  it("returns the same false result and error categories in Node.js and the browser", async () => {
    const browser = await failureOutcomes(api);
    const node = await commands.failureNodeOutcomes();
    expect(browser).toEqual({
      invalidSignature: false,
      malformedSignature: "InvalidInputError",
      malformedKey: "InvalidInputError",
      wrongContext: "AuthenticationError",
      wrongSecret: "AuthenticationError",
    });
    expect(node).toEqual(browser);
  });
});
