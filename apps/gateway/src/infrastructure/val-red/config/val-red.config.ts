import { Logger } from "@nestjs/common";
import { registerAs } from "@nestjs/config";
import { z } from "zod";

import type { IValRedConfig } from "@panteon/gateway/infrastructure/val-red/val-red.types";

const CONNECTION_SCHEMA = z.object({
  QUEUE_DATABASE: z
    .string()
    .regex(/^(0|[1-9]\d*)$/)
    .transform(Number)
    .pipe(z.number().int()),
  QUEUE_HOST: z.string().trim().min(1),
  QUEUE_PASSWORD: z.string().min(1),
  QUEUE_PORT: z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().max(65535)),
  QUEUE_TLS: z.enum(["true", "false"]).transform((value) => value === "true"),
  QUEUE_USERNAME: z.string().trim().min(1),
});

export default registerAs("val-red", (): IValRedConfig => {
  if (Object.keys(CONNECTION_SCHEMA.shape).every((key) => !process.env[key])) {
    return { status: "unconfigured" };
  }

  const parsed = CONNECTION_SCHEMA.safeParse(process.env);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    new Logger("ValRedConfig").warn(`ValRed connectivity disabled: missing or invalid ${fields}`);
    return { status: "invalid" };
  }

  const env = parsed.data;
  return {
    connection: {
      database: env.QUEUE_DATABASE,
      host: env.QUEUE_HOST,
      password: env.QUEUE_PASSWORD,
      port: env.QUEUE_PORT,
      tls: env.QUEUE_TLS,
      username: env.QUEUE_USERNAME,
    },
    status: "configured",
  };
});
