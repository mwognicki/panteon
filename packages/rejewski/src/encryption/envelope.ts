import { InvalidInputError } from "../errors/invalid-input.error";
import sodium from "../sodium";
import type { IEnvelope, IEnvelopeHeader } from "../types";
import { Algorithm } from "../types";

const ENVELOPE_FIELDS = ["secured", "nonce", "ciphertext"];
const SUPPLIED_KEY_HEADER: IEnvelopeHeader = {
  format: "rejewski.envelope",
  version: 1,
  algorithm: Algorithm.XChaCha20Poly1305Ietf,
  derivation: null,
};

function parseJson(serialized: unknown): unknown {
  if (typeof serialized !== "string") {
    throw new InvalidInputError("Expected serialized envelope string");
  }
  try {
    return JSON.parse(serialized);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new InvalidInputError("Invalid envelope JSON");
    }
    throw error;
  }
}

function decodeBase64url(value: unknown): Uint8Array {
  if (typeof value !== "string" || /[^A-Za-z0-9_-]/.test(value)) {
    throw new InvalidInputError("Invalid envelope encoding");
  }
  const remainder = value.length % 4;
  if (
    remainder === 1 ||
    (remainder === 2 && !"AQgw".includes(value.slice(-1))) ||
    (remainder === 3 && !"AEIMQUYcgkosw048".includes(value.slice(-1)))
  ) {
    throw new InvalidInputError("Noncanonical envelope encoding");
  }
  return sodium.from_base64(value, sodium.base64_variants.URLSAFE_NO_PADDING);
}

export function encodeSuppliedKeyHeader(): Uint8Array {
  const { format, version, algorithm, derivation } = SUPPLIED_KEY_HEADER;
  return new TextEncoder().encode(JSON.stringify([format, version, algorithm, derivation]));
}

export function encodeEnvelope(
  secured: Uint8Array,
  nonce: Uint8Array,
  ciphertext: Uint8Array,
): string {
  return JSON.stringify({
    secured: sodium.to_base64(secured, sodium.base64_variants.URLSAFE_NO_PADDING),
    nonce: sodium.to_base64(nonce, sodium.base64_variants.URLSAFE_NO_PADDING),
    ciphertext: sodium.to_base64(ciphertext, sodium.base64_variants.URLSAFE_NO_PADDING),
  } satisfies IEnvelope);
}

export function decodeEnvelope(serialized: string) {
  const envelope = parseJson(serialized);
  if (
    typeof envelope !== "object" ||
    envelope === null ||
    Array.isArray(envelope) ||
    Object.keys(envelope).length !== ENVELOPE_FIELDS.length ||
    !ENVELOPE_FIELDS.every((field) => Object.hasOwn(envelope, field)) ||
    !("secured" in envelope) ||
    !("nonce" in envelope) ||
    !("ciphertext" in envelope)
  ) {
    throw new InvalidInputError("Invalid envelope fields");
  }
  const secured = decodeBase64url(envelope.secured);
  const nonce = decodeBase64url(envelope.nonce);
  const ciphertext = decodeBase64url(envelope.ciphertext);
  if (nonce.length !== 24 || ciphertext.length < 16) {
    throw new InvalidInputError("Invalid nonce or ciphertext length");
  }
  let headerJson: string;
  try {
    headerJson = new TextDecoder("utf-8", { fatal: true }).decode(secured);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new InvalidInputError("Invalid envelope header UTF-8");
    }
    throw error;
  }
  const header = parseJson(headerJson);
  if (
    !Array.isArray(header) ||
    header.length !== 4 ||
    header[0] !== SUPPLIED_KEY_HEADER.format ||
    header[1] !== SUPPLIED_KEY_HEADER.version ||
    header[2] !== SUPPLIED_KEY_HEADER.algorithm ||
    header[3] !== null
  ) {
    throw new InvalidInputError("Invalid supplied-key envelope header");
  }
  return { secured, nonce, ciphertext };
}

export function frameAdditionalData(header: Uint8Array, additionalData: Uint8Array): Uint8Array {
  if (header.length > 0xffffffff) {
    throw new InvalidInputError("Envelope header is too large");
  }
  const framed = new Uint8Array(4 + header.length + additionalData.length);
  new DataView(framed.buffer).setUint32(0, header.length, false);
  framed.set(header, 4);
  framed.set(additionalData, 4 + header.length);
  return framed;
}
