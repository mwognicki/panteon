import { isISO6391, isISO31661Alpha2, ValidateBy } from "class-validator";

export function IsBcp47(): PropertyDecorator {
  return ValidateBy({
    name: "isBcp47",
    validator: {
      validate(value: unknown): boolean {
        if (typeof value !== "string") return false;
        const match = /^([a-z]{2})(?:[-_]([a-z]{2}))?$/i.exec(value);
        return (
          match !== null &&
          match[0] === value &&
          isISO6391(match[1]?.toLowerCase()) &&
          (!match[2] || isISO31661Alpha2(match[2].toUpperCase()))
        );
      },
      defaultMessage: () =>
        "$property must contain an ISO 639-1 language with an optional ISO country code separated by - or _",
    },
  });
}
