import {z} from "zod";
import {registerConfig} from "@panteon/gateway/shared/utils/config.utils";

export interface IUsersConfig {
    defaultEmail: string;
    defaultPassword?: string;
    defaultPasswordLength: number;
}

const USER_SCHEMA = z.object({
    USERS_DEFAULT_EMAIL: z.email().default("admin@panteon.local"),
    // Empty/whitespace means "generate a random password" — normalize to unset.
    USERS_DEFAULT_PASSWORD: z.preprocess(
        (value) => (typeof value === "string" && value.trim().length === 0 ? undefined : value),
        z.string().trim().min(8).max(128).optional(),
    ),
    USERS_DEFAULT_PASSWORD_LENGTH: z.coerce.number().min(8).max(128).default(24),
}).transform((env): IUsersConfig => ({
    defaultEmail: env.USERS_DEFAULT_EMAIL,
    defaultPassword: env.USERS_DEFAULT_PASSWORD,
    defaultPasswordLength: env.USERS_DEFAULT_PASSWORD_LENGTH
}));

export default registerConfig("users", USER_SCHEMA);
