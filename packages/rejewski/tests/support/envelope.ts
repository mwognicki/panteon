import type { IEnvelope } from "@panteon/rejewski";

import { base64url, unbase64url, UTF8_DECODER, UTF8_ENCODER } from "./encoding";

// Decode only inside assertions and deliberate fixture mutations, never in the SUT.
export const readEnvelope = (serialized: string): IEnvelope => JSON.parse(serialized) as IEnvelope;
export const readHeader = (serialized: string): unknown[] =>
  JSON.parse(UTF8_DECODER.decode(unbase64url(readEnvelope(serialized).secured))) as unknown[];

export function replaceHeader(serialized: string, header: unknown): string {
  return JSON.stringify({
    ...readEnvelope(serialized),
    secured: base64url(UTF8_ENCODER.encode(JSON.stringify(header))),
  });
}

// A one-bit change keeps the encoding and length valid while breaking authentication.
export function tamperEnvelope(serialized: string, field: "nonce" | "ciphertext"): string {
  const envelope = readEnvelope(serialized);
  const bytes = unbase64url(envelope[field]);
  bytes[0] = (bytes[0] ?? 0) ^ 1;
  return JSON.stringify({ ...envelope, [field]: base64url(bytes) });
}

export function reencodeHeader(serialized: string): string {
  return JSON.stringify({
    ...readEnvelope(serialized),
    secured: base64url(UTF8_ENCODER.encode(JSON.stringify(readHeader(serialized), null, 2))),
  });
}
