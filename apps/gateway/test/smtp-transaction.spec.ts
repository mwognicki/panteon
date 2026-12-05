import { randomUUID } from "node:crypto";

import { MikroORM } from "@mikro-orm/core";
import { ReflectMetadataProvider } from "@mikro-orm/decorators/legacy";
import { PostgreSqlDriver } from "@mikro-orm/postgresql";
import { UndeliverableEmailEntity } from "@panteon/gateway/infrastructure/smtp/entities/undeliverable-email.entity";
import { SmtpService } from "@panteon/gateway/infrastructure/smtp/services/smtp.service";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DATABASE_URL = process.env.PANTEON_TEST_DATABASE_URL;

describe.skipIf(!DATABASE_URL)("SMTP transaction ownership", () => {
  const schema = `smtp_${randomUUID().replaceAll("-", "")}`;
  let orm: MikroORM<PostgreSqlDriver>;

  beforeAll(async () => {
    orm = await MikroORM.init({
      clientUrl: DATABASE_URL,
      driver: PostgreSqlDriver,
      entities: [UndeliverableEmailEntity],
      metadataProvider: ReflectMetadataProvider,
      schema,
    });
    await orm.schema.create();
  });

  afterAll(async () => {
    try {
      await orm.em.getConnection().execute(`drop schema if exists "${schema}" cascade`);
    } finally {
      await orm.close(true);
    }
  });

  it("retains an undeliverable email when the caller's transaction rolls back", async () => {
    const service = new SmtpService({}, orm);
    const error = new Error("Caller rolled back");

    await expect(
      orm.em.transactional(async (em) => {
        em.create(UndeliverableEmailEntity, {
          reason: "CALLER_TRANSACTION",
          subject: "Caller-only record",
          to: [{ address: "caller@example.com" }],
        });
        await em.flush();
        await service.sendMail({
          subject: "Retained message",
          text: "Hello",
          to: { address: "recipient@example.com", name: "Recipient, Example" },
        });
        throw error;
      }),
    ).rejects.toBe(error);

    const records = await orm.em.fork().find(UndeliverableEmailEntity, {});
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      reason: "SMTP_NOT_CONFIGURED",
      subject: "Retained message",
      text: "Hello\n\nSent by Panteon.",
      to: [{ address: "recipient@example.com", name: "Recipient, Example" }],
    });
  });
});
