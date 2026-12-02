import { ApolloServerErrorCode, unwrapResolverError } from "@apollo/server/errors";
import { BadRequestException, HttpException, HttpStatus } from "@nestjs/common";
import { getValidationIssues } from "@panteon/gateway/shared/validation/validation.utils";
import type { GraphQLFormattedError } from "graphql";
import { GraphQLError } from "graphql";

const HTTP_ERROR_CODES: Readonly<Partial<Record<number, string>>> = {
  [HttpStatus.BAD_REQUEST]: "BAD_USER_INPUT",
  [HttpStatus.CONFLICT]: "CONFLICT",
  [HttpStatus.FORBIDDEN]: "FORBIDDEN",
  [HttpStatus.NOT_FOUND]: "NOT_FOUND",
  [HttpStatus.TOO_MANY_REQUESTS]: "TOO_MANY_REQUESTS",
  [HttpStatus.UNAUTHORIZED]: "UNAUTHENTICATED",
  [HttpStatus.UNPROCESSABLE_ENTITY]: "UNPROCESSABLE_ENTITY",
};

const REQUEST_ERROR_CODES = new Set<string>([
  ApolloServerErrorCode.BAD_REQUEST,
  ApolloServerErrorCode.BAD_USER_INPUT,
  ApolloServerErrorCode.GRAPHQL_PARSE_FAILED,
  ApolloServerErrorCode.GRAPHQL_VALIDATION_FAILED,
  ApolloServerErrorCode.OPERATION_RESOLUTION_FAILURE,
  ApolloServerErrorCode.PERSISTED_QUERY_NOT_FOUND,
  ApolloServerErrorCode.PERSISTED_QUERY_NOT_SUPPORTED,
]);

export function graphqlErrorFormatter(
  formattedError: GraphQLFormattedError,
  error: unknown,
): GraphQLFormattedError {
  // Resolver errors are wrapped by GraphQL; classify the underlying Nest exception.
  const exception = unwrapResolverError(error);
  const position = { locations: formattedError.locations, path: formattedError.path };

  if (exception instanceof HttpException) {
    const httpStatus = exception.getStatus();
    if (isClientErrorStatus(httpStatus)) {
      // The validation factory retains constraint details in the exception cause.
      if (exception instanceof BadRequestException) {
        const validationIssues = getValidationIssues(exception);
        if (validationIssues !== undefined) {
          return {
            ...position,
            message: "Input validation failed.",
            extensions: { code: "VALIDATION_ERROR", httpStatus, validationIssues },
          };
        }
      }

      // Other 4xx exceptions expose their public message without their response body.
      return {
        ...position,
        message: exception.message,
        extensions: {
          code: HTTP_ERROR_CODES[httpStatus] ?? "REQUEST_FAILED",
          httpStatus,
        },
      };
    }
  }

  const code = formattedError.extensions?.code;
  if (isGraphqlRequestError(error, code)) {
    return {
      ...position,
      message: formattedError.message,
      extensions: { code, httpStatus: HttpStatus.BAD_REQUEST },
    };
  }

  // Mask unexpected messages and extensions, including those from 5xx HTTP exceptions.
  return {
    ...position,
    message: "Internal server error.",
    extensions: {
      code: ApolloServerErrorCode.INTERNAL_SERVER_ERROR,
      httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
    },
  };
}

function isClientErrorStatus(httpStatus: number): boolean {
  return httpStatus >= HttpStatus.BAD_REQUEST && httpStatus < HttpStatus.INTERNAL_SERVER_ERROR;
}

function isGraphqlRequestError(error: unknown, code: unknown): boolean {
  // Request errors have no response path; resolver failures cannot opt in with a code.
  return (
    error instanceof GraphQLError &&
    !error.path &&
    typeof code === "string" &&
    REQUEST_ERROR_CODES.has(code)
  );
}
