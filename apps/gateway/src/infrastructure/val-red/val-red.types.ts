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
  connection?: IValRedConnectionConfig;
  status: TValRedConfigurationStatus;
}
