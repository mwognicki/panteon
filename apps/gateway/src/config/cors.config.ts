import type { CorsOptions } from "@nestjs/common/interfaces/external/cors-options.interface";
import { registerConfig } from "@panteon/gateway/shared/utils/config.utils";
import { z } from "zod";

function csv<T extends z.ZodType<string, string>>(item: T, fallback: string) {
  return z
    .string()
    .default(fallback)
    .transform((value) => (value.trim() ? value.split(",").map((entry) => entry.trim()) : []))
    .pipe(z.array(item));
}

const ORIGIN = z
  .string()
  .refine((value) => {
    if (!/^[a-z][a-z\d+.-]*:\/\/[^/?#@\s*]+$/i.test(value)) return false;
    try {
      const url = new URL(value);
      return Boolean(url.hostname) && url.protocol !== "file:";
    } catch {
      return false;
    }
  }, "Expected an exact origin (scheme://host[:port]) without paths, wildcards, credentials, or null")
  .transform((value) => {
    const url = new URL(value);
    return url.origin === "null" ? value : url.origin;
  });

const HEADER = z
  .string()
  .regex(/^[!#$%&'+.^_`|~\da-z-]+$/i, "Expected a header name without wildcards");

const CORS_SCHEMA = z
  .object({
    CORS_ALLOWED_HEADERS: csv(HEADER, "Content-Type,Authorization"),
    CORS_ALLOWED_ORIGINS: csv(ORIGIN, ""),
    CORS_CREDENTIALS: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
    CORS_EXPOSED_HEADERS: csv(HEADER, ""),
    CORS_MAX_AGE: z
      .string()
      .regex(/^(0|[1-9]\d*)$/, "Expected a non-negative integer number of seconds")
      .default("600")
      .transform(Number)
      .refine(Number.isSafeInteger, "Expected a safe integer number of seconds"),
    CORS_METHODS: csv(
      z.enum(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]),
      "POST",
    ).refine((methods) => methods.length > 0, "Expected at least one HTTP method"),
  })
  .transform(
    (env) =>
      ({
        allowedHeaders: env.CORS_ALLOWED_HEADERS,
        credentials: env.CORS_CREDENTIALS,
        exposedHeaders: env.CORS_EXPOSED_HEADERS,
        maxAge: env.CORS_MAX_AGE,
        methods: env.CORS_METHODS,
        optionsSuccessStatus: 204,
        origin: env.CORS_ALLOWED_ORIGINS,
        preflightContinue: false,
      }) satisfies CorsOptions,
  );

export default registerConfig("cors", CORS_SCHEMA);
