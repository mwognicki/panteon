import { Expose } from "class-transformer";

export class HealthConnectionDto {
  @Expose()
  host?: string;

  @Expose()
  port?: number;

  @Expose()
  database?: string;

  @Expose()
  tls?: boolean;
}
