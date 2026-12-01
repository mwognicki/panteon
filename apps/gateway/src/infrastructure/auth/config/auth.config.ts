import { z } from "zod";
import { registerConfig } from "@panteon/gateway/shared/utils/config.utils";

export interface IAuthTokenConfig {
  expiresIn: string;
  secret: string;
}

export interface IAuthConfig {
  accessToken: IAuthTokenConfig;
  refreshToken: IAuthTokenConfig;
}

const AUTH_SCHEMA = z
  .object({
    ACCESS_TOKEN_EXPIRES_IN: z.string().default("15m"),
    ACCESS_TOKEN_SECRET: z.string(),
    REFRESH_TOKEN_EXPIRES_IN: z.string().default("7d"),
    REFRESH_TOKEN_SECRET: z.string(),
  })
  .transform((env): IAuthConfig => ({
    accessToken: {
      expiresIn: env.ACCESS_TOKEN_EXPIRES_IN,
      secret: env.ACCESS_TOKEN_SECRET,
    },
    refreshToken: {
      expiresIn: env.REFRESH_TOKEN_EXPIRES_IN,
      secret: env.REFRESH_TOKEN_SECRET,
    },
  }));

export default registerConfig("auth", AUTH_SCHEMA);
