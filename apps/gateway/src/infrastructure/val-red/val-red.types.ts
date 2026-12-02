export interface IValRedConnectionConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: number;
  tls: boolean;
}

export type TValRedConfigurationStatus = "unconfigured" | "invalid" | "configured";

export interface IValRedConfig {
  database?: string;
  host?: string;
  password?: string;
  port?: string;
  tls?: string;
  username?: string;
}
