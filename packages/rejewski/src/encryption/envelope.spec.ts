import { EncryptionService, InvalidInputError } from "@panteon/rejewski";
import { describe, expect, it } from "vitest";

import vector from "../../tests/fixtures/encryption.json";
import { base64url, UTF8_ENCODER } from "../../tests/support/encoding";
import { readEnvelope, readHeader } from "../../tests/support/envelope";
import { encryptionKey } from "../../tests/support/key-fixtures";

describe("Rejecting noncanonical envelope encodings", () => {
  const service = new EncryptionService();

  it.each(["secured", "nonce", "ciphertext"] as const)(
    "rejects a trailing newline in %s",
    async (field) => {
      const envelope = readEnvelope(vector.sealedEmpty);
      envelope[field] += "\n";
      await expect(service.open(JSON.stringify(envelope), encryptionKey())).rejects.toBeInstanceOf(
        InvalidInputError,
      );
    },
  );

  it.each([1, 2])(
    "rejects nonzero padding bits in a header with %i trailing spaces",
    async (count) => {
      const envelope = readEnvelope(vector.sealedEmpty);
      const header = JSON.stringify(readHeader(vector.sealedEmpty)) + " ".repeat(count);
      envelope.secured = base64url(UTF8_ENCODER.encode(header));
      const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      const last = alphabet.indexOf(envelope.secured.slice(-1));
      envelope.secured = envelope.secured.slice(0, -1) + alphabet[last + 1];
      await expect(service.open(JSON.stringify(envelope), encryptionKey())).rejects.toBeInstanceOf(
        InvalidInputError,
      );
    },
  );

  it("rejects nonzero padding bits in the ciphertext", async () => {
    const envelope = readEnvelope(vector.sealedEmpty);
    envelope.ciphertext = envelope.ciphertext.slice(0, -1) + "h";
    await expect(service.open(JSON.stringify(envelope), encryptionKey())).rejects.toBeInstanceOf(
      InvalidInputError,
    );
  });
});
