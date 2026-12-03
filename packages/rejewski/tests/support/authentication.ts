import { AuthenticationError } from "@panteon/rejewski";
import { expect } from "vitest";

import { base64url } from "./encoding";

// Check the public failure without accepting plaintext or secret bytes in errors.
export async function expectAuthenticationFailure(
  operation: Promise<Uint8Array>,
  ...sensitive: Uint8Array[]
): Promise<void> {
  await expect(operation).rejects.toBeInstanceOf(AuthenticationError);
  const failure: unknown = await operation.catch((error: unknown) => error);
  const description = String(failure);
  for (const bytes of sensitive) {
    expect(description).not.toContain(base64url(bytes));
    expect(description).not.toContain(JSON.stringify(Array.from(bytes)));
  }
}
