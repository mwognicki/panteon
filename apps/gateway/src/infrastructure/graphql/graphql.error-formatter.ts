import { ApolloServerErrorCode, unwrapResolverError } from "@apollo/server/errors";
import { BadRequestException, HttpException, HttpStatus } from "@nestjs/common";
import { getValidationMessages } from "@panteon/gateway/infrastructure/graphql/graphql.validation";
import { GraphQLError } from "graphql";
import type { GraphQLFormattedError } from "graphql";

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
  const exception = unwrapResolverError(error);
  const position = { locations: formattedError.locations, path: formattedError.path };

  if (exception instanceof HttpException) {
    const httpStatus = exception.getStatus();
    if (httpStatus >= HttpStatus.BAD_REQUEST && httpStatus < HttpStatus.INTERNAL_SERVER_ERROR) {
      const messages =
        exception instanceof BadRequestException ? getValidationMessages(exception) : undefined;
      return {
        ...position,
        message: messages ? "Input validation failed." : exception.message,
        extensions: {
          code: messages ? "VALIDATION_ERROR" : (HTTP_ERROR_CODES[httpStatus] ?? "REQUEST_FAILED"),
          httpStatus,
          ...(messages && { messages }),
        },
      };
    }
  }

  const code = formattedError.extensions?.code;
  if (
    error instanceof GraphQLError &&
    !error.path &&
    typeof code === "string" &&
    REQUEST_ERROR_CODES.has(code)
  ) {
    return {
      ...position,
      message: formattedError.message,
      extensions: { code, httpStatus: HttpStatus.BAD_REQUEST },
    };
  }

  return {
    ...position,
    message: "Internal server error.",
    extensions: {
      code: ApolloServerErrorCode.INTERNAL_SERVER_ERROR,
      httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
    },
  };
}
