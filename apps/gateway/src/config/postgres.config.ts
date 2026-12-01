import {Migrator, TSMigrationGenerator} from "@mikro-orm/migrations";
import {z} from "zod";
import {registerConfig} from "@panteon/gateway/shared/utils/config.utils";

const POSTGRES_SCHEMA = z.object({
    PG_HOST: z.string().default("localhost"),
    PG_PORT: z.coerce.number().default(5432),
    PG_DATABASE: z.string(),
    PG_USERNAME: z.string(),
    PG_PASSWORD: z.string(),
    PG_SSL_MODE: z.string().default("disable"),
    PG_CHANNEL_BINDING: z.string().default("disable"),
}).transform((env) => ({
    host: env.PG_HOST,
    port: env.PG_PORT,
    database: env.PG_DATABASE,
    username: env.PG_USERNAME,
    password: env.PG_PASSWORD,
    driverOptions: {
        ssl: env.PG_SSL_MODE === "require",
        enableChannelBinding: env.PG_CHANNEL_BINDING === "require",
    },
    extensions: [Migrator],
    migrations: {
        tableName: "mikro_orm_migrations",
        path: "./migrations",
        pathTs: undefined,
        glob: "!(*.d).{js,ts,cjs}",
        silent: false,
        transactional: true,
        disableForeignKeys: false,
        allOrNothing: true,
        dropTables: true,
        safe: false,
        snapshot: true,
        snapshotOnMigrate: true,
        emit: "ts",
        generator: TSMigrationGenerator,
        fileName: (timestamp: string, name?: string) =>
            `Migration${timestamp}${name ? `_${name}` : ""}`,
    },
}))

export default registerConfig("postgres", POSTGRES_SCHEMA);