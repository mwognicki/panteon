import { InvalidInputError } from "@panteon/rejewski";
import { describe, expect, it } from "vitest";

import { base64url, UTF8_ENCODER } from "./encoding";
import { readEnvelope, readHeader, replaceHeader } from "./envelope";

// Both opening APIs must reject the same malformed wire data before decryption.
export function describeEnvelopeValidation(
  valid: string,
  open: (serialized: string) => Promise<Uint8Array>,
): void {
  const envelope = readEnvelope(valid);
  const header = readHeader(valid);

  describe("Rejecting malformed cryptographic envelopes", () => {
    it.each([
      ["invalid JSON", "{"],
      ["null", "null"],
      ["an array", "[]"],
      [
        "an extra field",
        JSON.stringify({ ...envelope, application: "outside the crypto boundary" }),
      ],
      ["a missing field", JSON.stringify({ ...envelope, nonce: undefined })],
      ["a non-string field", JSON.stringify({ ...envelope, nonce: 24 })],
      ["a short nonce", JSON.stringify({ ...envelope, nonce: base64url(new Uint8Array(23)) })],
      ["a long nonce", JSON.stringify({ ...envelope, nonce: base64url(new Uint8Array(25)) })],
      [
        "ciphertext shorter than its tag",
        JSON.stringify({ ...envelope, ciphertext: base64url(new Uint8Array(15)) }),
      ],
      [
        "invalid header UTF-8",
        JSON.stringify({ ...envelope, secured: base64url(Uint8Array.of(255)) }),
      ],
      [
        "invalid header JSON",
        JSON.stringify({ ...envelope, secured: base64url(UTF8_ENCODER.encode("{")) }),
      ],
      [
        "a header object instead of its wire tuple",
        replaceHeader(valid, { format: "rejewski.envelope", version: 1 }),
      ],
      ["a different format", replaceHeader(valid, ["other.envelope", ...header.slice(1)])],
      ["an unsupported version", replaceHeader(valid, [header[0], 2, ...header.slice(2)])],
      ["a string version", replaceHeader(valid, [header[0], "1", ...header.slice(2)])],
      [
        "an unsupported algorithm",
        replaceHeader(valid, [header[0], header[1], "chacha20-poly1305", header[3]]),
      ],
      ["an extra header element", replaceHeader(valid, [...header, "unexpected"])],
      ["a missing header element", replaceHeader(valid, header.slice(0, 3))],
    ])("rejects %s with an input error", async (_name, serialized) => {
      await expect(open(serialized)).rejects.toBeInstanceOf(InvalidInputError);
    });

    for (const field of ["secured", "nonce", "ciphertext"] as const) {
      it.each([
        ["padding", envelope[field] + "="],
        ["whitespace", " " + envelope[field]],
        ["the standard base64 alphabet", "+" + envelope[field].slice(1)],
        ["invalid characters", "!" + envelope[field].slice(1)],
        ["an impossible base64 length", "A"],
      ])(`rejects ${field} encoded with %s`, async (_name, value) => {
        await expect(open(JSON.stringify({ ...envelope, [field]: value }))).rejects.toBeInstanceOf(
          InvalidInputError,
        );
      });
    }

    it("rejects a non-string envelope supplied by an untyped caller", async () => {
      await expect(open(envelope as unknown as string)).rejects.toBeInstanceOf(InvalidInputError);
    });
  });
}
