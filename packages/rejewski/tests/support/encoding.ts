// Share the strict UTF-8 codec so malformed header bytes cannot be replaced silently.
export const UTF8_ENCODER = new TextEncoder();
export const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });

export function fromHex(value: string): Uint8Array {
  return Uint8Array.from(value.match(/../g) ?? [], (byte) => Number.parseInt(byte, 16));
}

// Test fixtures use the same portable representation in Node and real browsers.
export function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

export function unbase64url(value: string): Uint8Array {
  return Uint8Array.from(atob(value.replaceAll("-", "+").replaceAll("_", "/")), (byte) =>
    byte.charCodeAt(0),
  );
}
