import type { ConfigObject } from "@nestjs/config";
import { registerAs } from "@nestjs/config";
import { z } from "zod";

export function registerConfig<TConfig extends ConfigObject>(
  token: string,
  schema: z.ZodType<TConfig>,
) {
  return registerAs(token, (): TConfig => schema.parse(process.env));
}
