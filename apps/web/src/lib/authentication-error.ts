export class AuthenticationError extends Error {
  readonly status?: number;

  constructor(status?: number) {
    super("Authentication request failed.");
    this.name = "AuthenticationError";
    this.status = status;
  }
}
