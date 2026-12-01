import { Migrator, TSMigrationGenerator } from "@mikro-orm/migrations";
import { registerAs } from "@nestjs/config";

export default registerAs("postgres", () => ({
  host: process.env.PG_HOST,
  port: parseInt(process.env.PG_PORT ?? "5432", 10),
  database: process.env.PG_DATABASE,
  username: process.env.PG_USERNAME,
  password: process.env.PG_PASSWORD,
  driverOptions: {
    ssl: process.env.PG_SSL_MODE === "require",
    enableChannelBinding: process.env.PG_CHANNEL_BINDING === "require",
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
}));