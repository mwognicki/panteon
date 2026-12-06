import { BadRequestException } from "@nestjs/common";
import { z } from "zod";

export const SIGNAL_APP_PHONE_NUMBER = /^\+[1-9][0-9]{1,14}$/;
export const SIGNAL_APP_VERIFICATION_CODE = /^[0-9]{3}-?[0-9]{3}$/;
export const SIGNAL_APP_CAPTCHA_MAX_LENGTH = 8192;
export const SIGNAL_APP_PIN_MAX_LENGTH = 128;
export const SIGNAL_APP_NO_NUL = /^[^\0]*$/;

export const SIGNAL_APP_REGISTRATION = z.object({
  phoneNumber: z.string().regex(SIGNAL_APP_PHONE_NUMBER),
  isVoice: z
    .boolean()
    .nullish()
    .transform((value) => value ?? undefined),
  captchaToken: z
    .string()
    .min(1)
    .max(SIGNAL_APP_CAPTCHA_MAX_LENGTH)
    .regex(SIGNAL_APP_NO_NUL)
    .nullish()
    .transform((value) => value ?? undefined),
});

export const SIGNAL_APP_VERIFICATION = z.object({
  verificationCode: z
    .string()
    .regex(SIGNAL_APP_VERIFICATION_CODE)
    .transform((value) => value.replace("-", "")),
  pin: z
    .string()
    .min(1)
    .max(SIGNAL_APP_PIN_MAX_LENGTH)
    .regex(SIGNAL_APP_NO_NUL)
    .nullish()
    .transform((value) => value ?? undefined),
});

export function validateSignalAppAccountInput<T>(schema: z.ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) throw new BadRequestException("Invalid Signal account provisioning input.");
  return parsed.data;
}
