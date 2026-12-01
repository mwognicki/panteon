import { randomInt } from "node:crypto";

import { hash, verify } from "argon2";

export class StringUtils {
  private static _DIGITS = "0123456789";
  private static _LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
  private static _UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  private static _SPECIAL_CHARS = "!@#$%^&*_+~?><";

  static random(
    length: number,
    digits = true,
    lowercase = true,
    uppercase = true,
    specialChars = false,
  ): string {
    let chars = "";
    if (digits) chars += this._DIGITS + this._DIGITS;
    if (lowercase) chars += this._LOWERCASE;
    if (uppercase) chars += this._UPPERCASE;
    if (specialChars) chars += this._SPECIAL_CHARS + this._DIGITS; // @todo Better way to enhance likelihood of digits
    return Array.from(
      { length },
      () => chars[Math.floor(randomInt(0, chars.length))],
    ).join("");
  }

  static async hash(value: string): Promise<string> {
    return hash(value);
  }

  static async verify(value: string, hash: string): Promise<boolean> {
    return verify(hash, value);
  }
}
