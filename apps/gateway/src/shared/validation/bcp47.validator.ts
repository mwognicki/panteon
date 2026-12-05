import { normalizeCountryCode } from "@panteon/gateway/shared/utils/country-code.utils";
import { isISO6391, ValidateBy } from "class-validator";

export function isBcp47(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const match = /^([a-z]{2})(?:[-_]([a-z]{2}))?$/i.exec(value);
  return (
    match !== null &&
    match[0] === value &&
    isISO6391(match[1]?.toLowerCase()) &&
    (!match[2] || normalizeCountryCode(match[2]) !== undefined)
  );
}

export function IsBcp47(): PropertyDecorator {
  return ValidateBy({
    name: "isBcp47",
    validator: {
      validate: isBcp47,
      defaultMessage: () =>
        "$property must contain an ISO 639-1 language with an optional ISO country code separated by - or _",
    },
  });
}
