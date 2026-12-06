import { randomUUID } from "node:crypto";

import { MikroORM } from "@mikro-orm/core";
import { ReflectMetadataProvider } from "@mikro-orm/decorators/legacy";
import { PostgreSqlDriver } from "@mikro-orm/postgresql";
import type { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { SignalSettingsEntity } from "@panteon/gateway/infrastructure/signal/entities/signal-settings.entity";
import { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DATABASE_URL = process.env.PANTEON_TEST_DATABASE_URL;

describe.skipIf(!DATABASE_URL)("Signal status transaction ownership", () => {
  const schema = `signal_${randomUUID().replaceAll("-", "")}`;
  let orm: MikroORM<PostgreSqlDriver>;

  beforeAll(async () => {
    orm = await MikroORM.init({
      clientUrl: DATABASE_URL,
      driver: PostgreSqlDriver,
      entities: [SignalSettingsEntity],
      metadataProvider: ReflectMetadataProvider,
      schema,
      pool: { min: 1, max: 1 },
      driverOptions: { connectionTimeoutMillis: 1000 },
    });
    await orm.schema.create();
    await orm.em.fork().transactional(async (em) => {
      em.create(SignalSettingsEntity, { id: SignalSettingsEntity.ID, isEnabled: true });
    });
  });

  afterAll(async () => {
    try {
      await orm.em.getConnection().execute(`drop schema if exists "${schema}" cascade`);
    } finally {
      await orm.close(true);
    }
  });

  it("reads status while the unit of work owns the pool's only connection", async () => {
    await orm.em.fork().transactional(async (em) => {
      const service = new SignalService(
        { cliPath: "/client", dataDir: "/data", runnerPath: "/runner" },
        em,
        async () => true,
        {} as UsersService,
      );
      expect(await service.getStatus()).toEqual({ isEnabled: true, isCliAvailable: true });
    });
  });
});
