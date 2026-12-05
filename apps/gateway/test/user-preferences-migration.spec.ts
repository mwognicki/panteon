import { randomUUID } from "node:crypto";

import { MikroORM } from "@mikro-orm/core";
import { ReflectMetadataProvider } from "@mikro-orm/decorators/legacy";
import { PostgreSqlDriver } from "@mikro-orm/postgresql";
import { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { Migration20261205121947 } from "../migrations/Migration20261205121947";

const DATABASE_URL = process.env.PANTEON_TEST_DATABASE_URL;

describe.skipIf(!DATABASE_URL)("separate user preference migration", () => {
  let orm: MikroORM<PostgreSqlDriver>;

  beforeAll(async () => {
    orm = await MikroORM.init({
      clientUrl: DATABASE_URL,
      driver: PostgreSqlDriver,
      entities: [UserEntity],
      metadataProvider: ReflectMetadataProvider,
    });
  });

  afterAll(async () => {
    await orm.close(true);
  });

  async function withLegacyUsers(
    run: (up: Migration20261205121947, down: Migration20261205121947) => Promise<void>,
  ): Promise<void> {
    await orm.em.getConnection().transactional(async (transaction) => {
      const schema = `preferences_${randomUUID().replaceAll("-", "")}`;
      const up = new Migration20261205121947(orm.em.getDriver(), orm.config);
      const down = new Migration20261205121947(orm.em.getDriver(), orm.config);
      up.setTransactionContext(transaction);
      down.setTransactionContext(transaction);
      await up.execute(`create schema "${schema}"`);
      await up.execute(`set local search_path to "${schema}"`);
      await up.execute(`create table "users" (
        "id" integer primary key,
        "language_browser" varchar(8) null,
        "language_preferred" varchar(8) null
      )`);
      await up.execute(`insert into "users" values
        (1, null, null),
        (2, 'EN_pl', 'pl'),
        (3, 'fr', 'en-GQ'),
        (4, 'en_US', 'PL_gq'),
        (5, 'pl', 'en')`);
      await run(up, down);
      await up.execute(`drop schema "${schema}" cascade`);
    });
  }

  async function apply(
    migration: Migration20261205121947,
    direction: "up" | "down",
  ): Promise<void> {
    await migration[direction]();
    for (const query of migration.getQueries()) {
      await migration.execute(query);
    }
  }

  it("preserves language provenance and selects one country with the existing region precedence", async () => {
    await withLegacyUsers(async (up) => {
      await apply(up, "up");
      expect(await up.execute(`select * from "users" order by "id"`)).toEqual([
        {
          country: null,
          id: 1,
          language_browser: null,
          language_preferred: null,
        },
        {
          country: "PL",
          id: 2,
          language_browser: "en",
          language_preferred: "pl",
        },
        {
          country: "GQ",
          id: 3,
          language_browser: "fr",
          language_preferred: "en",
        },
        {
          country: "GQ",
          id: 4,
          language_browser: "en",
          language_preferred: "pl",
        },
        {
          country: null,
          id: 5,
          language_browser: "pl",
          language_preferred: "en",
        },
      ]);
    });
  });

  it("restores legacy languages with the selected country without inventing a missing country", async () => {
    await withLegacyUsers(async (up, down) => {
      await apply(up, "up");
      await apply(down, "down");
      expect(await down.execute(`select * from "users" order by "id"`)).toEqual([
        { id: 1, language_browser: null, language_preferred: null },
        { id: 2, language_browser: "en-PL", language_preferred: "pl-PL" },
        { id: 3, language_browser: "fr-GQ", language_preferred: "en-GQ" },
        { id: 4, language_browser: "en-GQ", language_preferred: "pl-GQ" },
        { id: 5, language_browser: "pl", language_preferred: "en" },
      ]);
    });
  });

  it.each([
    { cleared: "browser", remaining: "language_preferred", expected: "pl-GQ" },
    { cleared: "preferred", remaining: "language_browser", expected: "en-GQ" },
  ])(
    "retains country on rollback when $cleared language is absent",
    async ({ cleared, remaining, expected }) => {
      await withLegacyUsers(async (up, down) => {
        await apply(up, "up");
        await up.execute(`update "users" set "language_${cleared}" = null where "id" = 4`);
        await apply(down, "down");
        const [row] = await down.execute(`select * from "users" where "id" = 4`);
        expect(row).toMatchObject({
          [remaining]: expected,
          [`language_${cleared}`]: null,
        });
      });
    },
  );

  it("refuses rollback when country has no language at either level", async () => {
    await expect(
      withLegacyUsers(async (up, down) => {
        await apply(up, "up");
        await up.execute(
          `update "users" set "language_browser" = null, "language_preferred" = null where "id" = 4`,
        );
        await apply(down, "down");
      }),
    ).rejects.toThrow("a country has no language");
  });
});
