const AUTHENTICATED_KEY = "panteon:has-authenticated";

export function hasAuthenticatedBefore(): boolean {
  try {
    return localStorage.getItem(AUTHENTICATED_KEY) === "true";
  } catch {
    return false;
  }
}

export function rememberAuthentication(): void {
  try {
    localStorage.setItem(AUTHENTICATED_KEY, "true");
  } catch {
    // Unavailable browser storage must not interrupt authentication.
  }
}
