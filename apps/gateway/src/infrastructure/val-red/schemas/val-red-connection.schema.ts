import { z } from "zod";

export const VAL_RED_CONNECTION_SCHEMA = z.object({
  database: z
    .string()
    .regex(/^(0|[1-9]\d*)$/)
    .transform(Number)
    .pipe(z.number().int()),
  host: z.string().trim().min(1),
  password: z.string().min(1),
  port: z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().max(65535)),
  tls: z.enum(["true", "false"]).transform((value) => value === "true"),
  username: z.string().trim().min(1),
});
