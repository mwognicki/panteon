import type {
  IGraphqlErrorOptions,
  TGraphqlErrorKind,
  TGraphqlResponseError,
} from "@panteon/web/types/graphql";

export class GraphqlError extends Error {
  readonly kind: TGraphqlErrorKind;
  readonly status?: number;
  readonly errors: readonly TGraphqlResponseError[];

  constructor(message: string, options: IGraphqlErrorOptions) {
    super(message, { cause: options.cause });
    this.name = "GraphqlError";
    this.kind = options.kind;
    this.status = options.status;
    this.errors = options.errors ?? [];
  }
}
