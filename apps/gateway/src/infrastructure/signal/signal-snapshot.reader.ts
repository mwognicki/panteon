import { open } from "node:fs/promises";

import type { TSignalSnapshotReader } from "@panteon/gateway/infrastructure/signal/types/signal.types";

export const SIGNAL_SNAPSHOT_READER = Symbol("SIGNAL_SNAPSHOT_READER");

export const readSignalSnapshot: TSignalSnapshotReader = async (path) => {
  const file = await open(path, "r");
  try {
    const buffer = Buffer.alloc(4097);
    const { bytesRead } = await file.read(buffer);
    if (bytesRead > 4096) throw new Error("Signal diagnostic snapshot exceeds limit");
    return buffer.subarray(0, bytesRead).toString("utf8");
  } finally {
    await file.close();
  }
};
