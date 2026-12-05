import type { EntityRepository } from "@mikro-orm/core";
import { ConfigService } from "@nestjs/config";
import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";
import type { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("UsersService.resolveLanguage", () => {
  let languages: LanguagesService;
  let service: UsersService;

  beforeEach(() => {
    languages = new LanguagesService();
    service = new UsersService(new ConfigService(), {} as EntityRepository<UserEntity>, languages);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("retains the English and US defaults when preferences are absent", async () => {
    expect(await service.resolveLanguage()).toEqual({ app: "en-US" });
  });

  it("resolves preferred Polish while preserving its raw inputs", async () => {
    expect(await service.resolveLanguage({ preferred: "PL-gq", browser: "en-US" })).toEqual({
      app: "pl-GQ",
      browser: "en-US",
      preferred: "PL-gq",
    });
  });

  it("resolves Polish from the browser when no language is preferred", async () => {
    expect((await service.resolveLanguage({ browser: "pl_PL" })).app).toBe("pl-PL");
  });

  it("keeps preferred language ahead of browser language", async () => {
    expect((await service.resolveLanguage({ preferred: "en", browser: "pl-PL" })).app).toBe(
      "en-PL",
    );
  });

  it("retains default-language fallback for an unsupported preference", async () => {
    expect((await service.resolveLanguage({ preferred: "fr-GQ", browser: "pl-PL" })).app).toBe(
      "en-GQ",
    );
  });

  it("retains default-language fallback for an unsupported browser language", async () => {
    expect((await service.resolveLanguage({ browser: "fr-GQ" })).app).toBe("en-GQ");
  });

  it("keeps the default language independent of catalog ordering", async () => {
    vi.spyOn(languages, "getAvailableLanguages").mockResolvedValue([
      { iso2: "pl" },
      { iso2: "en" },
    ]);
    expect(await service.resolveLanguage()).toEqual({ app: "en-US" });
  });

  it("uses the shared catalog to determine which requested languages are supported", async () => {
    vi.spyOn(languages, "getAvailableLanguages").mockResolvedValue([{ iso2: "en" }]);
    expect((await service.resolveLanguage({ preferred: "pl-GQ" })).app).toBe("en-GQ");
  });

  it("propagates a catalog lookup failure", async () => {
    const error = new Error("Language catalog unavailable");
    vi.spyOn(languages, "getAvailableLanguages").mockRejectedValue(error);
    await expect(service.resolveLanguage({ preferred: "pl" })).rejects.toBe(error);
  });
});
