import { applyDecorators } from "@nestjs/common";
import { Transform } from "class-transformer";
import { isPhoneNumber, isURL, isUUID, ValidateBy } from "class-validator";

export function IsSignalAppIdentifier(): PropertyDecorator {
  return applyDecorators(
    Transform(
      ({ value }) => (typeof value === "string" ? normalizeSignalAppIdentifier(value) : value),
      { toClassOnly: true },
    ),
    ValidateBy({
      name: "isSignalAppIdentifier",
      validator: {
        validate: isSignalAppIdentifier,
        defaultMessage: () =>
          "$property must be a valid phone number, Signal username, ACI UUID, or Signal contact link",
      },
    }),
  );
}

function normalizeSignalAppIdentifier(identifier: string): string {
  const trimmed = identifier.trim();
  const linkPrefix = trimmed.match(/^[a-z][a-z\d+.-]*:\/\/[^/?#]+/i)?.[0];

  return linkPrefix
    ? linkPrefix.toLowerCase() + trimmed.slice(linkPrefix.length)
    : trimmed.toLowerCase();
}

function isSignalAppIdentifier(value: unknown): boolean {
  if (typeof value !== "string") return false;

  return (
    (value.startsWith("+") && isPhoneNumber(value)) ||
    isUUID(value, "loose") ||
    /^[a-z_][a-z\d_]{2,31}\.(?:0[1-9]|[1-9]\d+)$/.test(value) ||
    isURL(value, {
      disallow_auth: true,
      host_whitelist: ["signal.me"],
      protocols: ["https", "sgnl"],
      require_protocol: true,
    })
  );
}
