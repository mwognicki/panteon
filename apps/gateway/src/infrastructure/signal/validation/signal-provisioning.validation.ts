import { BadRequestException } from "@nestjs/common";
import type {
  IRegisterSignalAccount,
  IVerifySignalAccount,
} from "@panteon/gateway/infrastructure/signal/types/signal-provisioning.types";
import { z } from "zod";

export const SIGNAL_PHONE_NUMBER = /^\+[1-9][0-9]{1,14}$/;
export const SIGNAL_VERIFICATION_CODE = /^[0-9]{3}-?[0-9]{3}$/;
export const SIGNAL_CAPTCHA_MAX_LENGTH = 8192;
export const SIGNAL_PIN_MAX_LENGTH = 128;
export const SIGNAL_NO_NUL = /^[^\0]*$/;

const REGISTRATION = z.object({
  phoneNumber: z.string().regex(SIGNAL_PHONE_NUMBER),
  isVoice: z
    .boolean()
    .nullish()
    .transform((value) => value ?? undefined),
  captchaToken: z
    .string()
    .min(1)
    .max(SIGNAL_CAPTCHA_MAX_LENGTH)
    .regex(SIGNAL_NO_NUL)
    .nullish()
    .transform((value) => value ?? undefined),
});

const VERIFICATION = z.object({
  verificationCode: z
    .string()
    .regex(SIGNAL_VERIFICATION_CODE)
    .transform((value) => value.replace("-", "")),
  pin: z
    .string()
    .min(1)
    .max(SIGNAL_PIN_MAX_LENGTH)
    .regex(SIGNAL_NO_NUL)
    .nullish()
    .transform((value) => value ?? undefined),
});

export function parseSignalRegistration(input: IRegisterSignalAccount): IRegisterSignalAccount {
  const parsed = REGISTRATION.safeParse(input);
  if (!parsed.success) throw new BadRequestException("Invalid Signal registration input.");
  return parsed.data;
}

export function parseSignalVerification(input: IVerifySignalAccount): IVerifySignalAccount {
  const parsed = VERIFICATION.safeParse(input);
  if (!parsed.success) throw new BadRequestException("Invalid Signal verification input.");
  return parsed.data;
}
