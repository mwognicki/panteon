import type { EntityManager, MikroORM } from "@mikro-orm/core";
import { Logger } from "@nestjs/common";
import { UndeliverableEmailEntity } from "@panteon/gateway/infrastructure/smtp/entities/undeliverable-email.entity";
import { SmtpService } from "@panteon/gateway/infrastructure/smtp/services/smtp.service";
import type { ISmtpConfig } from "@panteon/gateway/infrastructure/smtp/types/smtp.types";
import nodemailer from "nodemailer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const CONFIG: ISmtpConfig = {
  from: "Panteon <sender@example.com>",
  connection: {
    host: "smtp.example.com",
    isSecure: false,
    password: "provider-password",
    port: 587,
    username: "sender@example.com",
  },
};

describe("SmtpService", () => {
  const sendMail = vi.fn();
  const verify = vi.fn();
  const create = vi.fn();
  const transactional = vi.fn(async (run: (em: EntityManager) => Promise<void>) => {
    await run({ create } as unknown as EntityManager);
  });
  const fork = vi.fn(() => ({ transactional }));
  const orm = { em: { fork } } as unknown as MikroORM;

  beforeEach(() => {
    vi.clearAllMocks();
    sendMail.mockReset().mockResolvedValue({});
    verify.mockReset().mockResolvedValue(true);
    vi.spyOn(Logger.prototype, "log").mockImplementation(() => {});
    vi.spyOn(Logger.prototype, "warn").mockImplementation(() => {});
    transactional.mockImplementation(async (run) => {
      await run({ create } as unknown as EntityManager);
    });
    vi.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail,
      verify,
    } as unknown as ReturnType<typeof nodemailer.createTransport>);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("allows startup and sending to proceed while connection verification is pending", async () => {
    verify.mockReturnValue(new Promise<boolean>(() => {}));
    const service = new SmtpService(CONFIG, orm);

    expect(service.onModuleInit()).toBeUndefined();
    expect(verify).toHaveBeenCalledOnce();
    expect(
      await service.sendMail({ subject: "Hello", text: "Hello", to: "recipient@example.com" }),
    ).toBe(true);
  });

  it("handles a failed background check without disabling later send attempts", async () => {
    verify.mockRejectedValue(new Error("SMTP unavailable"));
    const service = new SmtpService(CONFIG, orm);

    service.onModuleInit();
    await Promise.resolve();

    expect(Logger.prototype.warn).toHaveBeenCalledWith(
      "SMTP connection unavailable; sending will retry on demand.",
    );
    expect(
      await service.sendMail({ subject: "Hello", text: "Hello", to: "recipient@example.com" }),
    ).toBe(true);
    expect(transactional).not.toHaveBeenCalled();
  });

  it("adds the English footer to both bodies without changing the caller's message", async () => {
    const service = new SmtpService(CONFIG, orm);
    const mail = {
      html: "<p>Witaj!</p>",
      subject: "Powiadomienie",
      text: "Witaj!",
      to: "recipient@example.com",
    };

    expect(await service.sendMail(mail)).toBe(true);
    expect(sendMail).toHaveBeenCalledWith({
      ...mail,
      from: CONFIG.from,
      html: "<p>Witaj!</p>\n<p>Sent by Panteon.</p>",
      text: "Witaj!\n\nSent by Panteon.",
    });
    expect(mail.text).toBe("Witaj!");
    expect(mail.html).toBe("<p>Witaj!</p>");
    expect(transactional).not.toHaveBeenCalled();
  });

  it("places the footer inside a complete HTML document and preserves an explicit sender", async () => {
    const service = new SmtpService(CONFIG, orm);
    await service.sendMail({
      from: "other@example.com",
      html: "<html><body><p>Hello</p></BODY></html>",
      subject: "Hello",
      to: ["recipient@example.com"],
    });

    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "other@example.com",
        html: "<html><body><p>Hello</p><p>Sent by Panteon.</p>\n</body></html>",
        text: undefined,
      }),
    );
  });

  it("stores the final message in its own transaction when SMTP is not configured", async () => {
    const service = new SmtpService({}, orm);
    service.onModuleInit();

    expect(
      await service.sendMail({ subject: "Hello", text: "Hello", to: "recipient@example.com" }),
    ).toBe(false);

    expect(create).toHaveBeenCalledWith(UndeliverableEmailEntity, {
      from: undefined,
      html: undefined,
      reason: "SMTP_NOT_CONFIGURED",
      subject: "Hello",
      text: "Hello\n\nSent by Panteon.",
      to: ["recipient@example.com"],
    });
    expect(fork).toHaveBeenCalledWith({ disableContextResolution: true });
    expect(transactional).toHaveBeenCalledOnce();
    expect(sendMail).not.toHaveBeenCalled();
    expect(verify).not.toHaveBeenCalled();
  });

  it.each(["ECONNECTION", "EAUTH"])(
    "stores a message when SMTP is unavailable (%s)",
    async (code) => {
      const service = new SmtpService(CONFIG, orm);
      sendMail.mockRejectedValue(Object.assign(new Error("SMTP unavailable"), { code }));

      expect(
        await service.sendMail({ subject: "Hello", text: "Hello", to: ["recipient@example.com"] }),
      ).toBe(false);

      expect(create).toHaveBeenCalledWith(
        UndeliverableEmailEntity,
        expect.objectContaining({
          from: CONFIG.from,
          reason: code,
          text: "Hello\n\nSent by Panteon.",
        }),
      );
    },
  );

  it("keeps recipient rejections distinct from missing connectivity", async () => {
    const service = new SmtpService(CONFIG, orm);
    const error = Object.assign(new Error("Recipient rejected"), { code: "EENVELOPE" });
    sendMail.mockRejectedValue(error);

    await expect(
      service.sendMail({ subject: "Hello", text: "Hello", to: "recipient@example.com" }),
    ).rejects.toBe(error);
    expect(transactional).not.toHaveBeenCalled();
  });

  it("does not report a message as stored if its independent transaction fails", async () => {
    const service = new SmtpService({}, orm);
    const error = new Error("Database commit failed");
    transactional.mockRejectedValue(error);

    await expect(
      service.sendMail({ subject: "Hello", text: "Hello", to: "recipient@example.com" }),
    ).rejects.toBe(error);
  });
});
