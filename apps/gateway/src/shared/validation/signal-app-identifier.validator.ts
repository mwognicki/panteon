import { isSignalAppIdentifier } from "@panteon/gateway/shared/utils/signal-app-identifier.utils";
import { ValidateBy } from "class-validator";

export function IsSignalAppIdentifier(): PropertyDecorator {
  return ValidateBy({
    name: "isSignalAppIdentifier",
    validator: {
      validate: isSignalAppIdentifier,
      defaultMessage: () =>
        "$property must be a valid phone number, Signal username, ACI UUID, or Signal contact link",
    },
  });
}
