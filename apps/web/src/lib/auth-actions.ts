import type { TLoginWithPasswordMutationVariables } from "@panteon/web/generated/graphql";
import { AuthenticationError } from "@panteon/web/lib/authentication-error";

async function postAuthentication(
  path: string,
  input?: TLoginWithPasswordMutationVariables["input"],
) {
  let response: Response;
  try {
    response = await fetch(path, {
      body: input ? JSON.stringify(input) : undefined,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      method: "POST",
      redirect: "error",
    });
  } catch {
    throw new AuthenticationError();
  }
  if (!response.ok) throw new AuthenticationError(response.status);
}

export async function loginWithPassword(input: TLoginWithPasswordMutationVariables["input"]) {
  await postAuthentication("/api/auth/login", input);
}

export async function logout() {
  await postAuthentication("/api/auth/logout");
}
