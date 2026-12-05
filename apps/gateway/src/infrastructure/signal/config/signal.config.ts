import { isAbsolute } from "node:path";

import { registerConfig } from "@panteon/gateway/shared/utils/config.utils";
import { z } from "zod";

const SIGNAL_SCHEMA = z
  .object({
    SIGNAL_CLI_PATH: z.string().min(1).refine(isAbsolute).default("/usr/local/bin/signal-cli"),
    SIGNAL_DATA_DIR: z.string().min(1).refine(isAbsolute).default("/var/lib/signal-cli"),
  })
  .transform((env) => ({
    cliPath: env.SIGNAL_CLI_PATH,
    dataDir: env.SIGNAL_DATA_DIR,
  }));

export default registerConfig("signal", SIGNAL_SCHEMA);
