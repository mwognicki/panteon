import { registerAs } from "@nestjs/config";

import type { IValRedConfig } from "@panteon/gateway/infrastructure/val-red/val-red.types";

export default registerAs(
  "val-red",
  (): IValRedConfig => ({
    database: process.env.QUEUE_DATABASE,
    host: process.env.QUEUE_HOST,
    password: process.env.QUEUE_PASSWORD,
    port: process.env.QUEUE_PORT,
    tls: process.env.QUEUE_TLS,
    username: process.env.QUEUE_USERNAME,
  }),
);
