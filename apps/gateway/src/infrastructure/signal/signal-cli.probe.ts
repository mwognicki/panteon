import { constants } from "node:fs";
import { access, stat } from "node:fs/promises";

import type { TSignalCliProbe } from "@panteon/gateway/infrastructure/signal/types/signal.types";

export const SIGNAL_CLI_PROBE = Symbol("SIGNAL_CLI_PROBE");

export const probeSignalCli: TSignalCliProbe = async (path) => {
  try {
    const file = await stat(path);
    if (!file.isFile()) return false;
    await access(path, constants.X_OK);
    return true;
  } catch {
    return false;
  }
};
