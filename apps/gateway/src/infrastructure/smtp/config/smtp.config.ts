import { Logger } from "@nestjs/common";
import { registerAs } from "@nestjs/config";
import type { ISmtpConfig } from "@panteon/gateway/infrastructure/smtp/types/smtp.types";
import { z } from "zod";

const SMTP_SCHEMA = z.object({
  SMTP_FROM: z.string().trim().min(1),
  SMTP_FROM_NAME: z.string().trim().optional(),
  SMTP_HOST: z.string().trim().min(1),
  SMTP_PASSWORD: z.string().trim().min(1),
  SMTP_PORT: z
    .string()
    .trim()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().max(65535)),
  SMTP_SECURE: z.enum(["true", "false"]).transform((value) => value === "true"),
  SMTP_USERNAME: z.string().trim().min(1),
});

export default registerAs("smtp", (): ISmtpConfig => {
  const address = process.env.SMTP_FROM?.trim();
  const from = address
    ? { address, name: process.env.SMTP_FROM_NAME?.trim() || undefined }
    : undefined;
  if (Object.keys(SMTP_SCHEMA.shape).every((key) => !process.env[key]?.trim())) return {};

  const parsed = SMTP_SCHEMA.safeParse(process.env);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    new Logger("SmtpConfig").warn(`SMTP sending disabled: missing or invalid ${fields}`);
    return { from };
  }

  const env = parsed.data;
  return {
    from: { address: env.SMTP_FROM, name: env.SMTP_FROM_NAME || undefined },
    connection: {
      host: env.SMTP_HOST,
      isSecure: env.SMTP_SECURE,
      password: env.SMTP_PASSWORD,
      port: env.SMTP_PORT,
      username: env.SMTP_USERNAME,
    },
  };
});
