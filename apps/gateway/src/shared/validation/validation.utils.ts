import type { BadRequestException } from "@nestjs/common";
import type { IValidationIssue } from "@panteon/gateway/shared/validation/types/validation-issue.types";
import { ValidationError } from "class-validator";

export function getValidationIssues(
  exception: BadRequestException,
): IValidationIssue[] | undefined {
  const errors: unknown = exception.cause;
  if (!Array.isArray(errors) || !errors.every((error) => error instanceof ValidationError)) {
    return undefined;
  }

  const issues: IValidationIssue[] = [];
  collectValidationIssues(errors, "", issues);
  return issues;
}

function collectValidationIssues(
  errors: ValidationError[],
  parentPath: string,
  issues: IValidationIssue[],
): void {
  for (const error of errors) {
    const path = [parentPath, error.property].filter(Boolean).join(".");
    for (const [code, message] of Object.entries(error.constraints ?? {})) {
      issues.push({ code, message, path });
    }
    if (error.children?.length) {
      collectValidationIssues(error.children, path, issues);
    }
  }
}
