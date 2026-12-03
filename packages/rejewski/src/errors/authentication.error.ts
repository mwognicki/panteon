export class AuthenticationError extends Error {
  constructor(message = "Cryptographic authentication failed") {
    super(message);
    this.name = "AuthenticationError";
  }
}
