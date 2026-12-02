// @llm Keep credential composition separate from the GraphQL transport.
export function graphqlCredentials(accessToken?: string) {
  const headers = new Headers();
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  return { credentials: "same-origin", headers } satisfies RequestInit;
}
