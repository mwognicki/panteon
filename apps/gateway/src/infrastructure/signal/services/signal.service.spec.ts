import type { EntityManager } from "@mikro-orm/postgresql";
import type { ConfigType } from "@nestjs/config";
import type signalConfig from "@panteon/gateway/infrastructure/signal/config/signal.config";
import { SignalSettingsEntity } from "@panteon/gateway/infrastructure/signal/entities/signal-settings.entity";
import { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import { describe, expect, it, vi } from "vitest";

const CONFIG: ConfigType<typeof signalConfig> = {
  cliPath: "/usr/local/bin/signal-cli",
  dataDir: "/var/lib/signal-cli",
  runnerPath: "/usr/local/lib/panteon/signal-run.sh",
};

describe("SignalService", () => {
  it("preserves opt-in when the CLI is unavailable", async () => {
    const settings = new SignalSettingsEntity();
    settings.isEnabled = true;
    const em = { findOneOrFail: vi.fn().mockResolvedValue(settings) } as unknown as EntityManager;
    const service = new SignalService(CONFIG, em, vi.fn().mockResolvedValue(false));

    expect(await service.getStatus()).toEqual({ isEnabled: true, isCliAvailable: false });
    expect(settings.isEnabled).toBe(true);
  });

  it("does not opt in merely because the CLI is available", async () => {
    const em = {
      findOneOrFail: vi.fn().mockResolvedValue(new SignalSettingsEntity()),
    } as unknown as EntityManager;
    const service = new SignalService(CONFIG, em, vi.fn().mockResolvedValue(true));

    expect(await service.getStatus()).toEqual({ isEnabled: false, isCliAvailable: true });
  });
});
