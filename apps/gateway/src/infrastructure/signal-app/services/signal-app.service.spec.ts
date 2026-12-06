import type { EntityManager } from "@mikro-orm/postgresql";
import type { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { SIGNAL_APP_SETTINGS_ID } from "@panteon/gateway/infrastructure/signal-app/entities/signal-app-settings.entity";
import type { SignalAppCliService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app-cli.service";
import { SignalAppService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app.service";
import { describe, expect, it, vi } from "vitest";

function fixture(isEnabled = false) {
  const settings = { isEnabled };
  const findOneOrFail = vi.fn().mockResolvedValue(settings);
  const fork = vi.fn().mockReturnValue({ findOneOrFail });
  const flush = vi.fn();
  const getById = vi.fn().mockResolvedValue({ isPrimary: true });
  const isCliAvailable = vi.fn().mockResolvedValue(false);
  const readMaintenanceDiagnostics = vi.fn().mockResolvedValue({ snapshotStatus: "missing" });
  const service = new SignalAppService(
    { findOneOrFail, fork, flush } as unknown as EntityManager,
    { getById } as unknown as UsersService,
    { isCliAvailable, readMaintenanceDiagnostics } as unknown as SignalAppCliService,
  );
  return {
    service,
    settings,
    findOneOrFail,
    fork,
    flush,
    getById,
    isCliAvailable,
    readMaintenanceDiagnostics,
  };
}

describe("SignalAppService", () => {
  it.each([false, true])(
    "preserves preference %s when the CLI is unavailable",
    async (isEnabled) => {
      const { service, settings } = fixture(isEnabled);
      expect(await service.getStatus()).toEqual({
        isEnabled,
        isCliAvailable: false,
        snapshotStatus: "missing",
      });
      expect(settings.isEnabled).toBe(isEnabled);
    },
  );

  it("combines availability and persisted maintenance diagnostics without enabling sending", async () => {
    const { service, isCliAvailable, readMaintenanceDiagnostics } = fixture();
    isCliAvailable.mockResolvedValue(true);
    readMaintenanceDiagnostics.mockResolvedValue({
      snapshotStatus: "available",
      maintenanceOutcome: "failed",
    });
    expect(await service.getStatus()).toEqual({
      isEnabled: false,
      isCliAvailable: true,
      snapshotStatus: "available",
      maintenanceOutcome: "failed",
    });
  });

  it("reads fresh settings using the active transaction on every status call", async () => {
    const { service, settings, fork, findOneOrFail } = fixture();
    expect((await service.getStatus()).isEnabled).toBe(false);
    settings.isEnabled = true;
    expect((await service.getStatus()).isEnabled).toBe(true);
    expect(fork).toHaveBeenNthCalledWith(1, { keepTransactionContext: true });
    expect(fork).toHaveBeenNthCalledWith(2, { keepTransactionContext: true });
    expect(findOneOrFail).toHaveBeenCalledWith(expect.any(Function), SIGNAL_APP_SETTINGS_ID);
  });

  it("changes preferences idempotently and leaves flushing to the unit of work", async () => {
    const { service, settings, flush, isCliAvailable, readMaintenanceDiagnostics } = fixture();
    for (const isEnabled of [true, true, false, false]) {
      expect(await service.setSendingEnabled("primary", isEnabled)).toBe(true);
      expect(settings.isEnabled).toBe(isEnabled);
    }
    expect(flush).not.toHaveBeenCalled();
    expect(isCliAvailable).not.toHaveBeenCalled();
    expect(readMaintenanceDiagnostics).not.toHaveBeenCalled();
  });

  it("denies non-primary management before reading or mutating settings", async () => {
    const { service, settings, getById, findOneOrFail, flush } = fixture();
    getById.mockResolvedValue({ isPrimary: false });
    await expect(service.setSendingEnabled("ordinary", true)).rejects.toMatchObject({
      status: 403,
    });
    expect(settings.isEnabled).toBe(false);
    expect(findOneOrFail).not.toHaveBeenCalled();
    expect(flush).not.toHaveBeenCalled();
  });

  it("authorizes using the actor without reading settings or account state", async () => {
    const { service, findOneOrFail, getById } = fixture();
    await expect(service.assertCanManageSignalApp("primary")).resolves.toBeUndefined();
    getById.mockResolvedValue({ isPrimary: false });
    await expect(service.assertCanManageSignalApp("ordinary")).rejects.toMatchObject({
      status: 403,
    });
    expect(findOneOrFail).not.toHaveBeenCalled();
  });
});
