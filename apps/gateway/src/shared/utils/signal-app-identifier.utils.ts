import { isPhoneNumber, isURL, isUUID } from "class-validator";

export function normalizeSignalAppIdentifier(identifier: string): string {
  const trimmed = identifier.trim();
  const linkPrefix = trimmed.match(/^[a-z][a-z\d+.-]*:\/\/[^/?#]+/i)?.[0];

  return linkPrefix
    ? linkPrefix.toLowerCase() + trimmed.slice(linkPrefix.length)
    : trimmed.toLowerCase();
}

export function isSignalAppIdentifier(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const identifier = normalizeSignalAppIdentifier(value);

  return (
    (identifier.startsWith("+") && isPhoneNumber(identifier)) ||
    isUUID(identifier, "loose") ||
    /^[a-z_][a-z\d_]{2,31}\.(?:0[1-9]|[1-9]\d+)$/.test(identifier) ||
    isURL(identifier, {
      disallow_auth: true,
      host_whitelist: ["signal.me"],
      protocols: ["https", "sgnl"],
      require_protocol: true,
    })
  );
}
