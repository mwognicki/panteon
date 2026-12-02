# GraphQL error contract

The gateway owns GraphQL error formatting. Errors use the standard `errors`
array alongside any execution `data`. Each error has a string `message`, optional
GraphQL `locations` and response `path`, and the following `extensions`:

| Field | Type | Meaning |
|---|---|---|
| `code` | `string` | Stable error category for client handling |
| `httpStatus` | `number` | HTTP classification of this error, independent of the response's transport status |
| `messages` | `{ path: string; code: string; message: string }[]` | Present for input validation failures; one entry per failed constraint |

The formatter constructs these extensions explicitly. Stack traces, original
exception responses, validation targets and values, and arbitrary error context
are excluded, including in development.

## Input validation

The global Nest `ValidationPipe` retains class-validator errors through its
exception factory rather than flattening them into message strings. The formatter
returns `VALIDATION_ERROR`, `httpStatus: 400`, and the summary message
`Input validation failed.`:

```json
{
  "errors": [
    {
      "message": "Input validation failed.",
      "path": ["loginWithPassword"],
      "extensions": {
        "code": "VALIDATION_ERROR",
        "httpStatus": 400,
        "messages": [
          {
            "path": "email",
            "code": "isEmail",
            "message": "email must be an email"
          }
        ]
      }
    }
  ],
  "data": null
}
```

A validation entry's `path` is relative to the validated input, distinct from
the GraphQL response path. Nested properties and array indices use dot notation,
for example `addresses.0.city`; an empty path identifies a failure on the input
itself. Constraints on both parent and child properties are retained. The entry's
`code` is the class-validator constraint name, including custom validator names.
Its `message` is the validator's public message; custom messages must be suitable
for clients and should not interpolate secrets or submitted credentials.

## Expected application failures

Application code uses Nest's built-in HTTP exception classes. A 4xx exception
exposes its string `message` and maps its status to the following code:

| Status | Code |
|---|---|
| 400 | `BAD_USER_INPUT` |
| 401 | `UNAUTHENTICATED` |
| 403 | `FORBIDDEN` |
| 404 | `NOT_FOUND` |
| 409 | `CONFLICT` |
| 422 | `UNPROCESSABLE_ENTITY` |
| 429 | `TOO_MANY_REQUESTS` |
| Other 4xx | `REQUEST_FAILED` |

For example, rejected credentials produce `UNAUTHENTICATED`, `httpStatus: 401`,
and `Unauthorized` from the existing `UnauthorizedException`. Only exceptions
carrying class-validator failures from the validation factory become
`VALIDATION_ERROR`; an ordinary `BadRequestException` remains `BAD_USER_INPUT`.
Exception response objects and causes are not public payloads.

## GraphQL request failures

Before field execution, Apollo's `GRAPHQL_PARSE_FAILED`,
`GRAPHQL_VALIDATION_FAILED`, `BAD_USER_INPUT`, `BAD_REQUEST`,
`OPERATION_RESOLUTION_FAILURE`, `PERSISTED_QUERY_NOT_FOUND`, and
`PERSISTED_QUERY_NOT_SUPPORTED` retain their messages, codes, and locations.
Their error classification is `httpStatus: 400`. Schema validation errors remain
distinct from class-validator failures.

This handling applies to GraphQL request errors without a response path. A
resolver cannot expose an unexpected error by attaching a request-error code.

## Unexpected failures

Other errors, including 5xx HTTP exceptions, return only the public message
`Internal server error.`, `code: INTERNAL_SERVER_ERROR`, and `httpStatus: 500`,
alongside the GraphQL locations and response path when available. Underlying
messages, causes, and extension fields are masked.

## Transport and web compatibility

Formatting does not set the HTTP response status or replace GraphQL execution
semantics, including partial data and null propagation. `extensions.httpStatus`
classifies an individual error; it is not the HTTP status of the response. Clients
must inspect `errors` even when the response status is 200.

The web proxy preserves the gateway's actual HTTP status and JSON body.
`graphqlRequest` throws `GraphqlError` on a GraphQL error, including when partial
data is present. It keeps the original errors and their extensions in `errors`
and takes its top-level message from the first error. Its `kind` distinguishes
HTTP failures from GraphQL errors on successful HTTP responses; its `status`
contains the transport status. Clients read error categories and field validation
messages from each entry's `extensions`, independently of those transport fields.

## Implementation

`apps/gateway/src/infrastructure/graphql/` owns the formatter and validation
exception factory. `MainModule` registers the formatter with Nest's automatic HTTP
error transformation disabled, so one formatter owns the public contract and
reads the actual exception through Apollo's `unwrapResolverError`. Bootstrap
registers the validation factory on the global pipe.

See [Apollo error handling](https://www.apollographql.com/docs/apollo-server/data/errors)
and [Nest validation](https://docs.nestjs.com/application/validation) for the
framework extension points.
