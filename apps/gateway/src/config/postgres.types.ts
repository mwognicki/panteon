export interface IPostgresConnectionConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  driverOptions: {
    ssl: boolean;
    enableChannelBinding: boolean;
  };
}
