import type { OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  COMMAND_TIMEOUT_MS,
  CONNECT_TIMEOUT_MS,
  MAX_RETRIES_PER_REQUEST,
  RESP2_PROTOCOL_VERSION,
} from "@panteon/gateway/infrastructure/val-red/val-red.consts";
import type {
  IValRedConfig,
  IValRedSafeConfig,
  TValRedConnectionEvent,
} from "@panteon/gateway/infrastructure/val-red/val-red.types";
import Redis from "ioredis";

@Injectable()
export class ValRedService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(ValRedService.name);
  private resolvedConfig?: IValRedConfig;
  private client?: Redis;
  private connectionEvent?: TValRedConnectionEvent;

  constructor(private readonly configService: ConfigService) {}

  private get config(): IValRedConfig | undefined {
    return (this.resolvedConfig ??= this.configService.get<IValRedConfig>("val-red"));
  }

  get safeConfig(): IValRedSafeConfig | undefined {
    const connection = this.config?.connection;
    if (!connection) return undefined;
    return {
      database: connection.database,
      host: connection.host,
      port: connection.port,
      tls: connection.tls,
    };
  }

  onModuleInit(): void {
    const connection = this.config?.connection;
    if (!connection) return;

    const client = new Redis({
      autoResendUnfulfilledCommands: false,
      commandTimeout: COMMAND_TIMEOUT_MS,
      connectTimeout: CONNECT_TIMEOUT_MS,
      db: connection.database,
      enableOfflineQueue: false,
      host: connection.host,
      lazyConnect: true,
      maxRetriesPerRequest: MAX_RETRIES_PER_REQUEST,
      password: connection.password,
      port: connection.port,
      protocol: RESP2_PROTOCOL_VERSION,
      tls: connection.tls ? {} : undefined,
      username: connection.username,
    });
    this.client = client;
    client.on("ready", this.reportConnection.bind(this, "ready"));
    client.on("error", this.reportConnection.bind(this, "error"));
    client.on("close", this.reportConnection.bind(this, "close"));
    void client.connect().catch(this.reportConnection.bind(this, "error"));
  }

  getClient(): Redis | undefined {
    return this.client?.status === "ready" ? this.client : undefined;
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

  private reportConnection(event: TValRedConnectionEvent): void {
    if (!this.client || this.connectionEvent === event) return;
    this.connectionEvent = event;
    switch (event) {
      case "ready":
        this.logger.log("ValRed connection ready.");
        break;
      case "error":
        this.logger.warn("ValRed connection error; dependent functionality is unavailable.");
        break;
      case "close":
        this.logger.warn("ValRed connection closed; dependent functionality is unavailable.");
        break;
    }
  }
}
