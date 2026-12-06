import { randomUUID } from "node:crypto";

import { MikroORM } from "@mikro-orm/core";
import { ReflectMetadataProvider } from "@mikro-orm/decorators/legacy";
import { PostgreSqlDriver } from "@mikro-orm/postgresql";
import type { UsersService } from "@panteon/gateway/app/users/services/users.service";
import {
  SIGNAL_APP_SETTINGS_ID,
  SignalAppSettingsEntity,
} from "@panteon/gateway/infrastructure/signal-app/entities/signal-app-settings.entity";
import { SignalAppService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app.service";
import type { SignalAppCliService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app-cli.service";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DATABASE_URL = process.env.PANTEON_TEST_DATABASE_URL;

describe.skipIf(!DATABASE_URL)("Signal status transaction ownership", () => {
  const schema = `signal_${randomUUID().replaceAll("-", "")}`;
  let orm: MikroORM<PostgreSqlDriver>;

  beforeAll(async () => {
    orm = await MikroORM.init({
      clientUrl: DATABASE_URL,
      driver: PostgreSqlDriver,
      entities: [SignalAppSettingsEntity],
      metadataProvider: ReflectMetadataProvider,
      schema,
      pool: { min: 1, max: 1 },
      driverOptions: { connectionTimeoutMillis: 1000 },
    });
    await orm.schema.create();
    await orm.em.fork().transactional(async (em) => {
      em.create(SignalAppSettingsEntity, { id: SIGNAL_APP_SETTINGS_ID, isEnabled: true });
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
      const service = new SignalAppService(
        em,
        { getById: async () => ({ isPrimary: true }) } as unknown as UsersService,
        {
          isCliAvailable: async () => true,
          readMaintenanceDiagnostics: async () => ({ snapshotStatus: "missing" }),
        } as unknown as SignalAppCliService,
      );
      expect(await service.getStatus()).toEqual({
        isEnabled: true,
        isCliAvailable: true,
        snapshotStatus: "missing",
      });
    });
  });
  it("persists preference changes at the unit-of-work boundary without an explicit service flush", async () => {
    await orm.em.fork().transactional(async (em) => {
      const service = new SignalAppService(
        em,
        { getById: async () => ({ isPrimary: true }) } as unknown as UsersService,
        {} as SignalAppCliService,
      );
      await service.setSendingEnabled("primary", false);
    });
    expect(
      (await orm.em.fork().findOneOrFail(SignalAppSettingsEntity, SIGNAL_APP_SETTINGS_ID))
        .isEnabled,
    ).toBe(false);
  });
});
