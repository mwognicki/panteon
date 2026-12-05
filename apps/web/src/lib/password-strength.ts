import { isPasswordStrongEnough } from "@panteon/web/lib/password-validation";
import zxcvbn from "zxcvbn";

export function getPasswordStrength(value: string) {
  const score = value ? zxcvbn(value).score : 0;
  const isValid = isPasswordStrongEnough(value);
  const color =
    score === 0 ? "red" : score === 1 ? "orange" : score === 2 || !isValid ? "yellow" : "green";
  const percentage = (Math.min(score, isValid ? 4 : 3) / 4) * 100;
  return { score, color, isValid, percentage };
}
