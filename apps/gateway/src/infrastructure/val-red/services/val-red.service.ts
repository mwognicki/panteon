import type { OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { Inject, Injectable, Logger } from "@nestjs/common";
import valRedConfig from "@panteon/gateway/infrastructure/val-red/config/val-red.config";
import { VAL_RED_CONNECTION_SCHEMA } from "@panteon/gateway/infrastructure/val-red/schemas/val-red-connection.schema";
import type {
  IValRedConfig,
  IValRedConnectionConfig,
  TValRedConfigurationStatus,
} from "@panteon/gateway/infrastructure/val-red/val-red.types";
import Redis from "ioredis";

@Injectable()
export class ValRedService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(ValRedService.name);
  private readonly configurationStatus: TValRedConfigurationStatus;
  private readonly connection?: IValRedConnectionConfig;
  private client?: Redis;
  private connected?: boolean;

  constructor(@Inject(valRedConfig.KEY) config: IValRedConfig) {
    if (Object.values(config).every((value) => !value)) {
      this.configurationStatus = "unconfigured";
      return;
    }

    const parsed = VAL_RED_CONNECTION_SCHEMA.safeParse(config);
    if (!parsed.success) {
      this.configurationStatus = "invalid";
      const fields = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
      this.logger.warn(`ValRed connectivity disabled: missing or invalid ${fields}`);
      return;
    }

    this.configurationStatus = "configured";
    this.connection = parsed.data;
  }

  onModuleInit(): void {
    const connection = this.connection;
    if (!connection) return;

    const client = new Redis({
      autoResendUnfulfilledCommands: false,
      commandTimeout: 1000,
      connectTimeout: 2000,
      db: connection.database,
      enableOfflineQueue: false,
      host: connection.host,
      lazyConnect: true,
      maxRetriesPerRequest: 0,
      password: connection.password,
      port: connection.port,
      protocol: 2,
      tls: connection.tls ? {} : undefined,
      username: connection.username,
    });
    this.client = client;
    client.on("ready", () => this.reportConnection(true));
    client.on("error", () => this.reportConnection(false));
    client.on("close", () => this.reportConnection(false));
    void client.connect().catch(() => this.reportConnection(false));
  }

  getClient(): Redis | undefined {
    return this.client?.status === "ready" ? this.client : undefined;
  }

  getConfigurationStatus(): TValRedConfigurationStatus {
    return this.configurationStatus;
  }

  async ping(): Promise<boolean> {
    const client = this.getClient();
    if (!client) return false;
    try {
      return (await client.ping()) === "PONG";
    } catch {
      return false;
    }
  }

  async onApplicationShutdown(): Promise<void> {
    const client = this.client;
    this.client = undefined;
    if (!client) return;
    try {
      if (client.status === "ready") await client.quit();
    } catch {
      this.logger.warn("ValRed connection could not close gracefully; disconnecting.");
    } finally {
      client.disconnect();
    }
  }

  private reportConnection(connected: boolean): void {
    if (!this.client || this.connected === connected) return;
    this.connected = connected;
    if (connected) this.logger.log("ValRed connection ready.");
    else this.logger.warn("ValRed connection unavailable; dependent functionality is unavailable.");
  }
}
