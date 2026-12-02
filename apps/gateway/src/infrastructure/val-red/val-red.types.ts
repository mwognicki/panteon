export interface IValRedConnectionConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: number;
  tls: boolean;
}

export interface IValRedConfig {
  connection?: IValRedConnectionConfig;
}

export type TValRedConnectionEvent = "ready" | "error" | "close";
