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

export interface IValRedSafeConfig {
  host: string;
  port: number;
  database: number;
  tls: boolean;
}

export type TValRedConnectionEvent = "ready" | "error" | "close";
