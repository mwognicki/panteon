import type { EntityManager } from "@mikro-orm/postgresql";
import type { ConfigType } from "@nestjs/config";
import type { UsersService } from "@panteon/gateway/app/users/services/users.service";
import type signalConfig from "@panteon/gateway/infrastructure/signal/config/signal.config";
import { SignalSettingsEntity } from "@panteon/gateway/infrastructure/signal/entities/signal-settings.entity";
import { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import { describe, expect, it, vi } from "vitest";

const CONFIG: ConfigType<typeof signalConfig> = {
  cliPath: "/usr/local/bin/signal-cli",
  dataDir: "/var/lib/signal-cli",
  runnerPath: "/usr/local/lib/panteon/signal-run.sh",
};
const USERS = { getById: vi.fn() } as unknown as UsersService;

describe("SignalService", () => {
  it("preserves opt-in when the CLI is unavailable", async () => {
    const settings = new SignalSettingsEntity();
    settings.isEnabled = true;
    const em = { findOneOrFail: vi.fn().mockResolvedValue(settings) } as unknown as EntityManager;
    const service = new SignalService(CONFIG, em, vi.fn().mockResolvedValue(false), USERS);

    expect(await service.getStatus()).toEqual({ isEnabled: true, isCliAvailable: false });
    expect(settings.isEnabled).toBe(true);
  });

  it("does not opt in merely because the CLI is available", async () => {
    const em = {
      findOneOrFail: vi.fn().mockResolvedValue(new SignalSettingsEntity()),
    } as unknown as EntityManager;
    const service = new SignalService(CONFIG, em, vi.fn().mockResolvedValue(true), USERS);

    expect(await service.getStatus()).toEqual({ isEnabled: false, isCliAvailable: true });
  });

  it.each([false, true])(
    "allows only the primary user to manage Signal when enabled=%s",
    async (isEnabled) => {
      const settings = new SignalSettingsEntity();
      settings.isEnabled = isEnabled;
      const em = { findOneOrFail: vi.fn().mockResolvedValue(settings) } as unknown as EntityManager;
      const getById = vi.fn().mockResolvedValue({ isPrimary: false });
      const users = { getById } as unknown as UsersService;
      const service = new SignalService(CONFIG, em, vi.fn(), users);
      await expect(service.assertCanManage("ordinary-user")).rejects.toMatchObject({ status: 403 });
      getById.mockResolvedValue({ isPrimary: true });
      await expect(service.assertCanManage("primary-user")).resolves.toBeUndefined();
      expect(settings.isEnabled).toBe(isEnabled);
    },
  );
});
