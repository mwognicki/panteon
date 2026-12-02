import { BadRequestException } from "@nestjs/common";
import type { ValidationError } from "class-validator";

export function createValidationException(errors: ValidationError[]): BadRequestException {
  return new BadRequestException("VALIDATION_ERROR", { cause: errors });
}
