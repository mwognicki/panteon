import { MikroORM } from "@mikro-orm/core";
import type { OnModuleInit } from "@nestjs/common";
import { Inject, Injectable, Logger } from "@nestjs/common";
import smtpConfig from "@panteon/gateway/infrastructure/smtp/config/smtp.config";
import { UndeliverableEmailEntity } from "@panteon/gateway/infrastructure/smtp/entities/undeliverable-email.entity";
import type { ISmtpConfig, ISmtpMail } from "@panteon/gateway/infrastructure/smtp/types/smtp.types";
import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import type { SentMessageInfo } from "nodemailer/lib/smtp-transport";

const CONNECTION_ERRORS = new Set(["EAUTH", "ECONNECTION", "EDNS", "ESOCKET", "ETIMEDOUT", "ETLS"]);

@Injectable()
export class SmtpService implements OnModuleInit {
  private readonly logger = new Logger(SmtpService.name);
  private readonly transporter?: Transporter<SentMessageInfo>;

  constructor(
    @Inject(smtpConfig.KEY) private readonly config: ISmtpConfig,
    private readonly orm: MikroORM,
  ) {
    const connection = config.connection;
    if (!connection) return;

    this.transporter = nodemailer.createTransport({
      auth: { user: connection.username, pass: connection.password },
      connectionTimeout: 5000,
      dnsTimeout: 5000,
      greetingTimeout: 5000,
      host: connection.host,
      port: connection.port,
      secure: connection.isSecure,
      socketTimeout: 10000,
    });
  }

  onModuleInit(): void {
    void this.checkConnectivity();
  }

  async checkConnectivity(): Promise<boolean> {
    if (!this.transporter) return false;

    try {
      await this.transporter.verify();
      this.logger.log("SMTP connection ready.");
      return true;
    } catch {
      this.logger.warn("SMTP connection unavailable; sending will retry on demand.");
      return false;
    }
  }

  async sendMail(mail: ISmtpMail): Promise<boolean> {
    const message = this.appendFooter({ ...mail, from: mail.from ?? this.config.from });
    let reason = "SMTP_NOT_CONFIGURED";

    if (this.transporter) {
      try {
        await this.transporter.sendMail(message);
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
        ...mail,
        to: Array.isArray(mail.to) ? mail.to : [mail.to],
        reason,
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
