import type { EntityManager, MikroORM } from "@mikro-orm/core";
import { UndeliverableEmailEntity } from "@panteon/gateway/infrastructure/smtp/entities/undeliverable-email.entity";
import { SmtpService } from "@panteon/gateway/infrastructure/smtp/services/smtp.service";
import type { ISmtpConfig } from "@panteon/gateway/infrastructure/smtp/types/smtp.types";
import nodemailer from "nodemailer";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const CONFIG: ISmtpConfig = {
  from: { address: "sender@example.com", name: "Panteon" },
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
    transactional.mockImplementation(async (run) => {
      await run({ create } as unknown as EntityManager);
    });
    vi.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail,
      verify,
    } as unknown as ReturnType<typeof nodemailer.createTransport>);
  });

  it("creates one transport on demand and allows sends during pending verification", async () => {
    verify.mockReturnValue(new Promise<boolean>(() => {}));
    const service = new SmtpService(CONFIG, orm);

    expect(nodemailer.createTransport).not.toHaveBeenCalled();
    void service.checkConnectivity();
    expect(verify).toHaveBeenCalledOnce();
    expect(
      await service.sendMail({
        subject: "Hello",
        text: "Hello",
        to: { address: "recipient@example.com", name: "Recipient, Example" },
      }),
    ).toBe(true);
    expect(nodemailer.createTransport).toHaveBeenCalledOnce();
  });

  it("describes failed authentication without disabling later send attempts", async () => {
    verify.mockRejectedValue(Object.assign(new Error("Provider error details"), { code: "EAUTH" }));
    const service = new SmtpService(CONFIG, orm);

    expect(await service.checkConnectivity()).toEqual({
      isConnected: false,
      reason: { code: "EAUTH", description: "SMTP authentication failed." },
    });
    expect(
      await service.sendMail({
        subject: "Hello",
        text: "Hello",
        to: { address: "recipient@example.com", name: "Recipient, Example" },
      }),
    ).toBe(true);
    expect(transactional).not.toHaveBeenCalled();
  });

  it("describes an unknown verification failure without exposing provider details", async () => {
    verify.mockRejectedValue(new Error("Provider error details"));
    const service = new SmtpService(CONFIG, orm);

    expect(await service.checkConnectivity()).toEqual({
      isConnected: false,
      reason: { code: "SMTP_UNAVAILABLE", description: "SMTP connectivity verification failed." },
    });
  });

  it("adds the English footer to both bodies without changing the caller's message", async () => {
    const service = new SmtpService(CONFIG, orm);
    const mail = {
      html: "<p>Witaj!</p>",
      subject: "Powiadomienie",
      text: "Witaj!",
      to: { address: "recipient@example.com", name: "Recipient, Example" },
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
      from: { address: "other@example.com", name: "Other sender" },
      html: "<html><body><p>Hello</p></BODY></html>",
      subject: "Hello",
      to: [{ address: "recipient@example.com", name: "Recipient, Example" }],
    });

    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: { address: "other@example.com", name: "Other sender" },
        html: "<html><body><p>Hello</p><p>Sent by Panteon.</p>\n</body></html>",
        text: undefined,
      }),
    );
  });

  it("stores the final message in its own transaction when SMTP is not configured", async () => {
    const service = new SmtpService({}, orm);
    expect(await service.checkConnectivity()).toEqual({
      isConnected: false,
      reason: { code: "SMTP_NOT_CONFIGURED", description: "SMTP is not configured." },
    });

    expect(
      await service.sendMail({
        subject: "Hello",
        text: "Hello",
        to: { address: "recipient@example.com", name: "Recipient, Example" },
      }),
    ).toBe(false);

    expect(create).toHaveBeenCalledWith(UndeliverableEmailEntity, {
      html: undefined,
      reason: "SMTP_NOT_CONFIGURED",
      subject: "Hello",
      text: "Hello\n\nSent by Panteon.",
      to: [{ address: "recipient@example.com", name: "Recipient, Example" }],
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
        await service.sendMail({
          subject: "Hello",
          text: "Hello",
          to: [{ address: "recipient@example.com", name: "Recipient, Example" }],
        }),
      ).toBe(false);

      expect(create).toHaveBeenCalledWith(
        UndeliverableEmailEntity,
        expect.objectContaining({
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
      service.sendMail({
        subject: "Hello",
        text: "Hello",
        to: { address: "recipient@example.com", name: "Recipient, Example" },
      }),
    ).rejects.toBe(error);
    expect(transactional).not.toHaveBeenCalled();
  });

  it("does not report a message as stored if its independent transaction fails", async () => {
    const service = new SmtpService({}, orm);
    const error = new Error("Database commit failed");
    transactional.mockRejectedValue(error);

    await expect(
      service.sendMail({
        subject: "Hello",
        text: "Hello",
        to: { address: "recipient@example.com", name: "Recipient, Example" },
      }),
    ).rejects.toBe(error);
  });
});
