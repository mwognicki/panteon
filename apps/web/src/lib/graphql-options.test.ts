// @vitest-environment node
import { LoginWithPasswordDocument, TypedDocumentString } from "@panteon/web/generated/graphql";
import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

import { graphqlMutationOptions, graphqlQueryOptions } from "./graphql-options";

afterEach(() => vi.unstubAllGlobals());

describe("graphqlQueryOptions", () => {
  it("separates cached variables while keeping bearer tokens out of query keys", () => {
    const query = new TypedDocumentString<{ id: string }, { id: string }>(
      "query ById($id: ID!) { item(id: $id) { id } }",
    );
    const first = graphqlQueryOptions(["item"], {
      accessToken: "private-token",
      query,
      variables: { id: "1" },
    });
    const second = graphqlQueryOptions(["item"], { query, variables: { id: "2" } });

    expect(first.queryKey).not.toEqual(second.queryKey);
    expect(JSON.stringify(first.queryKey)).not.toContain("private-token");
  });
});

describe("graphqlMutationOptions", () => {
  it("passes submitted variables without including credentials in the mutation key", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ data: {} }));
    vi.stubGlobal("fetch", fetchMock);
    const variables = { input: { email: "user@example.test", password: "test-password" } };
    const options = graphqlMutationOptions({ query: LoginWithPasswordDocument });
    const mutate = options.mutationFn;
    if (!mutate) throw new Error("Missing mutation function");

    await mutate(variables, {
      client: new QueryClient(),
      meta: undefined,
      mutationKey: options.mutationKey,
    });

    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)).variables).toEqual(variables);
    expect(JSON.stringify(options.mutationKey)).not.toContain("test-password");
  });
});
