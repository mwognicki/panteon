import { isISO31661Alpha2, ValidateBy } from "class-validator";

export function IsLanguage(): PropertyDecorator {
  return ValidateBy({
    name: "isLanguage",
    validator: {
      validate(value: unknown): boolean {
        if (typeof value !== "string") return false;
        const match = /^[a-z]{2}(?:[-_]([a-z]{2}))?$/i.exec(value);
        return (
          match !== null &&
          match[0] === value &&
          (!match[1] || isISO31661Alpha2(match[1].toUpperCase()))
        );
      },
      defaultMessage: () =>
        "$property must contain a two-letter language with an optional ISO country code separated by - or _",
    },
  });
}
