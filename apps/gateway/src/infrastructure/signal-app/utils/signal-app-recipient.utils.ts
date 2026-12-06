import { SIGNAL_APP_PHONE_NUMBER } from "@panteon/gateway/infrastructure/signal-app/validation/validate-signal-app-account-input.validation";
import { isPhoneNumber, isUUID } from "class-validator";

// Storage accepts contact-shaped URLs; sending requires a routable phone or
// username-link fragment. Never fetch a recipient URL as an HTTP resource.
export function getSignalAppRecipientArgs(value: unknown): string[] | undefined {
  if (typeof value !== "string" || value.length > 4096) return undefined;
  const identifier = value.trim();
  if (isPhoneRecipient(identifier) || isUUID(identifier, "loose"))
    return ["--", identifier.toLowerCase()];
  if (/^[a-z_][a-z\d_]{2,31}\.(?:0[1-9]|[1-9]\d+)$/i.test(identifier)) {
    return ["--username", identifier.toLowerCase()];
  }
  try {
    const link = new URL(identifier);
    if (
      !["https:", "sgnl:"].includes(link.protocol) ||
      link.hostname.toLowerCase() !== "signal.me" ||
      link.username ||
      link.password ||
      link.port ||
      (link.pathname !== "/" && link.pathname !== "") ||
      link.search
    )
      return undefined;
    if (link.hash.startsWith("#p/")) {
      const number = decodeURIComponent(link.hash.slice(3));
      return isPhoneRecipient(number) ? ["--", number] : undefined;
    }
    if (/^#eu\/[a-z\d_-]+={0,2}$/i.test(link.hash)) {
      return ["--username", `https://signal.me/${link.hash}`];
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function isPhoneRecipient(value: string): boolean {
  return SIGNAL_APP_PHONE_NUMBER.test(value) && isPhoneNumber(value);
}
