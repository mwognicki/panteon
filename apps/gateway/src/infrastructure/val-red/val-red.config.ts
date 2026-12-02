import { Logger } from "@nestjs/common";
import { registerAs } from "@nestjs/config";
import { z } from "zod";

import type { IValRedConfig } from "./val-red.types";

const CONNECTION_SCHEMA = z.object({
  REDIS_DATABASE: z
    .string()
    .regex(/^(0|[1-9]\d*)$/)
    .transform(Number)
    .pipe(z.number().int()),
  REDIS_HOST: z.string().trim().min(1),
  REDIS_PASSWORD: z.string().min(1),
  REDIS_PORT: z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().max(65535)),
  REDIS_TLS: z.enum(["true", "false"]).transform((value) => value === "true"),
  REDIS_USERNAME: z.string().trim().min(1),
});

export default registerAs("val-red", (): IValRedConfig => {
  if (Object.keys(CONNECTION_SCHEMA.shape).every((key) => !process.env[key])) return {};

  const parsed = CONNECTION_SCHEMA.safeParse(process.env);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    new Logger("ValRedConfig").warn(`ValRed connectivity disabled: missing or invalid ${fields}`);
    return {};
  }

  const env = parsed.data;
  return {
    connection: {
      database: env.REDIS_DATABASE,
      host: env.REDIS_HOST,
      password: env.REDIS_PASSWORD,
      port: env.REDIS_PORT,
      tls: env.REDIS_TLS,
      username: env.REDIS_USERNAME,
    },
  };
});
