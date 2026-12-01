import {z} from "zod";
import {registerConfig} from "@panteon/gateway/shared/utils/config.utils";

export interface IAppConfig {
  port: number;
}

 const APP_SCHEMA = z.object({
  PORT: z.coerce.number().min(3000).max(9999).default(3000.)
}).transform((env):IAppConfig => ({
   port: env.PORT,
 }))

export default registerConfig("app", APP_SCHEMA);
