import { BadRequestException } from "@nestjs/common";
import type { IValidationMessage } from "@panteon/gateway/infrastructure/graphql/types/validation-message.types";
import { ValidationError } from "class-validator";

export function createValidationException(errors: ValidationError[]): BadRequestException {
  return new BadRequestException("VALIDATION_ERROR", { cause: errors });
}

export function getValidationMessages(
  exception: BadRequestException,
): IValidationMessage[] | undefined {
  const errors: unknown = exception.cause;
  if (!Array.isArray(errors) || !errors.every((error) => error instanceof ValidationError)) {
    return undefined;
  }

  const messages: IValidationMessage[] = [];
  collectValidationMessages(errors, "", messages);
  return messages;
}

function collectValidationMessages(
  errors: ValidationError[],
  parentPath: string,
  messages: IValidationMessage[],
): void {
  for (const error of errors) {
    const path = [parentPath, error.property].filter(Boolean).join(".");
    for (const [code, message] of Object.entries(error.constraints ?? {})) {
      messages.push({ code, message, path });
    }
    if (error.children?.length) {
      collectValidationMessages(error.children, path, messages);
    }
  }
}
