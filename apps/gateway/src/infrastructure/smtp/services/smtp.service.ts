import { MikroORM } from "@mikro-orm/core";
import { Inject, Injectable } from "@nestjs/common";
import smtpConfig from "@panteon/gateway/infrastructure/smtp/config/smtp.config";
import { UndeliverableEmailEntity } from "@panteon/gateway/infrastructure/smtp/entities/undeliverable-email.entity";
import type {
  ISmtpConfig,
  ISmtpConnectivityResult,
  ISmtpMail,
} from "@panteon/gateway/infrastructure/smtp/types/smtp.types";
import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import type { SentMessageInfo } from "nodemailer/lib/smtp-transport";

const CONNECTION_ERRORS = new Map([
  ["EAUTH", "SMTP authentication failed."],
  ["ECONNECTION", "The SMTP connection could not be established or was closed."],
  ["EDNS", "The SMTP server address could not be resolved."],
  ["ESOCKET", "An SMTP socket error occurred."],
  ["ETIMEDOUT", "The SMTP connection timed out."],
  ["ETLS", "SMTP TLS negotiation failed."],
]);

@Injectable()
export class SmtpService {
  private _transporter?: Transporter<SentMessageInfo>;

  constructor(
    @Inject(smtpConfig.KEY) private readonly config: ISmtpConfig,
    private readonly orm: MikroORM,
  ) {}

  private get transporter(): Transporter<SentMessageInfo> | undefined {
    if (this._transporter) return this._transporter;
    const connection = this.config.connection;
    if (!connection) return;

    this._transporter = nodemailer.createTransport({
      auth: { user: connection.username, pass: connection.password },
      connectionTimeout: 5000,
      dnsTimeout: 5000,
      greetingTimeout: 5000,
      host: connection.host,
      port: connection.port,
      secure: connection.isSecure,
      socketTimeout: 10000,
    });
    return this._transporter;
  }

  async checkConnectivity(): Promise<ISmtpConnectivityResult> {
    const transporter = this.transporter;
    if (!transporter) {
      return {
        isConnected: false,
        reason: { code: "SMTP_NOT_CONFIGURED", description: "SMTP is not configured." },
      };
    }

    try {
      await transporter.verify();
      return { isConnected: true };
    } catch (error) {
      const code =
        error instanceof Error && "code" in error && typeof error.code === "string"
          ? error.code
          : "SMTP_UNAVAILABLE";
      return {
        isConnected: false,
        reason: {
          code,
          description: CONNECTION_ERRORS.get(code) ?? "SMTP connectivity verification failed.",
        },
      };
    }
  }

  async sendMail(mail: ISmtpMail): Promise<boolean> {
    const message = this.appendFooter({ ...mail, from: mail.from ?? this.config.from });
    let reason = "SMTP_NOT_CONFIGURED";
    const transporter = this.transporter;

    if (transporter) {
      try {
        await transporter.sendMail(message);
        return true;
      } catch (error) {
        if (
          !(error instanceof Error) ||
          !("code" in error) ||
          typeof error.code !== "string" ||
          !CONNECTION_ERRORS.has(error.code)
        ) {
          throw error;
        }
        reason = error.code;
      }
    }

    await this.storeUndeliverable(message, reason);
    return false;
  }

  private async storeUndeliverable(mail: ISmtpMail, reason: string): Promise<void> {
    // @llm SMTP owns its transaction, including when invoked inside a request transaction.
    const fork = this.orm.em.fork({ disableContextResolution: true });
    await fork.transactional(async (em) => {
      em.create(UndeliverableEmailEntity, {
        html: mail.html,
        reason,
        subject: mail.subject,
        text: mail.text,
        to: Array.isArray(mail.to) ? mail.to : [mail.to],
      });
    });
  }

  private appendFooter(mail: ISmtpMail): ISmtpMail {
    const footer = this.getFooter();
    const htmlFooter = `<p>${footer}</p>`;
    return {
      ...mail,
      text:
        mail.text !== undefined || mail.html === undefined
          ? `${mail.text ?? ""}\n\n${footer}`
          : undefined,
      html:
        mail.html === undefined
          ? undefined
          : /<\/body\s*>/i.test(mail.html)
            ? mail.html.replace(/<\/body\s*>/i, `${htmlFooter}\n</body>`)
            : `${mail.html}\n${htmlFooter}`,
    };
  }

  private getFooter(): string {
    return "Sent by Panteon.";
  }
}
