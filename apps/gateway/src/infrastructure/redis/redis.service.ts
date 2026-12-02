import type { OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { Inject, Injectable, Logger } from "@nestjs/common";
import Redis from "ioredis";

import redisConfig from "./redis.config";
import type { IRedisConfig } from "./redis.types";

@Injectable()
export class RedisService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(RedisService.name);
  private client?: Redis;
  private connected?: boolean;

  constructor(@Inject(redisConfig.KEY) private readonly config: IRedisConfig) {}

  onModuleInit(): void {
    const connection = this.config.connection;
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
      this.logger.warn("Redis connection could not close gracefully; disconnecting.");
    } finally {
      client.disconnect();
    }
  }

  private reportConnection(connected: boolean): void {
    if (!this.client || this.connected === connected) return;
    this.connected = connected;
    if (connected) this.logger.log("Redis connection ready.");
    else this.logger.warn("Redis connection unavailable; dependent functionality is unavailable.");
  }
}
