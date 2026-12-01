import { registerAs } from "@nestjs/config";

function resolveDefaultPassword(envValue?: string|null) {
    const stringValue = String(envValue ?? "").trim();
    if(stringValue.length === 0) {
        return undefined
    } else if(stringValue.length < 8) {
        throw new Error("Default password must be at least 8 characters long");
    } else {
        return stringValue;
    }
}

export default registerAs('users', () => ({
    defaultEmail: process.env.USERS_DEFAULT_EMAIL ?? "admin@panteon.local",
    defaultPassword: resolveDefaultPassword(process.env.USERS_DEFAULT_PASSWORD),
    defaultPasswordLength: parseInt(process.env.USERS_DEFAULT_PASSWORD_LENGTH ?? "24", 10)
}))