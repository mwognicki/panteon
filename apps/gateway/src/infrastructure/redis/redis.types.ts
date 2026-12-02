export interface IRedisConnectionConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: number;
  tls: boolean;
}

export interface IRedisConfig {
  connection?: IRedisConnectionConfig;
}
