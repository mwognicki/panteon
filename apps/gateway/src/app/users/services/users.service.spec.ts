import type { EntityRepository } from "@mikro-orm/core";
import { ConfigService } from "@nestjs/config";
import type { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { beforeEach, describe, expect, it, vi } from "vitest";

describe("UsersService.resolveLanguage", () => {
  let service: UsersService;

  beforeEach(() => {
    service = new UsersService(new ConfigService(), {} as EntityRepository<UserEntity>);
    vi.spyOn(service, "getAvailableLanguages").mockResolvedValue(["en", "en-GB", "de", "pl"]);
  });

  it("falls back to English when no language is stored", async () => {
    await expect(service.resolveLanguage()).resolves.toEqual({ appLanguage: "en" });
  });

  it("falls back to English without overwriting unsupported stored languages", async () => {
    await expect(service.resolveLanguage({ browser: "fr-FR", preferred: "es-ES" })).resolves.toEqual({
      browser: "fr-FR",
      preferred: "es-ES",
      appLanguage: "en",
    });
  });

  it("matches the browser locale exactly before its base language", async () => {
    await expect(service.resolveLanguage({ browser: "EN-GB" })).resolves.toEqual({
      browser: "EN-GB",
      appLanguage: "en-GB",
    });
  });

  it("prefers the user's supported base language over the browser language", async () => {
    await expect(service.resolveLanguage({ browser: "de-DE", preferred: "PL-PL" })).resolves.toEqual({
      browser: "de-DE",
      preferred: "PL-PL",
      appLanguage: "pl",
    });
  });

  it("uses the browser language when the preferred language is unavailable", async () => {
    await expect(service.resolveLanguage({ browser: "de-DE", preferred: "es-ES" })).resolves.toEqual({
      browser: "de-DE",
      preferred: "es-ES",
      appLanguage: "de",
    });
  });

  it("uses the languages returned by the asynchronous lookup", async () => {
    vi.mocked(service.getAvailableLanguages).mockResolvedValue(["en", "fr"]);

    await expect(service.resolveLanguage({ preferred: "fr-FR" })).resolves.toEqual({
      preferred: "fr-FR",
      appLanguage: "fr",
    });
  });

  it("surfaces lookup failures instead of silently substituting English", async () => {
    const error = new Error("Language lookup failed");
    vi.mocked(service.getAvailableLanguages).mockRejectedValue(error);

    await expect(service.resolveLanguage({ preferred: "pl-PL" })).rejects.toBe(error);
  });
});
