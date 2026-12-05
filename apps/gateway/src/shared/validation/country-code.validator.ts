import { normalizeCountryCode } from "@panteon/gateway/shared/utils/country-code.utils";
import { ValidateBy } from "class-validator";

export function IsCountryCode(): PropertyDecorator {
  return ValidateBy({
    name: "isCountryCode",
    validator: {
      validate: (value: unknown) => normalizeCountryCode(value) !== undefined,
      defaultMessage: () => "$property must contain an ISO 3166-1 alpha-2 country code",
    },
  });
}
