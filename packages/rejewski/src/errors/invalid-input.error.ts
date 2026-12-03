export class InvalidInputError extends Error {
  constructor(message = "Invalid cryptographic input") {
    super(message);
    this.name = "InvalidInputError";
  }
}
