import type { EntityRepository } from "@mikro-orm/core";
import { ConfigService } from "@nestjs/config";
import type { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { describe, expect, it } from "vitest";

describe("UsersService.resolveLanguage", () => {
  const service = new UsersService(new ConfigService(), {} as EntityRepository<UserEntity>);

  it("falls back to English when no language is stored", () => {
    expect(service.resolveLanguage()).toEqual({ appLanguage: "en" });
  });

  it("falls back to English without overwriting unsupported stored languages", () => {
    expect(service.resolveLanguage({ browser: "de-DE", preferred: "pl-PL" })).toEqual({
      browser: "de-DE",
      preferred: "pl-PL",
      appLanguage: "en",
    });
  });

  it("resolves an English browser locale while preserving its original identifier", () => {
    expect(service.resolveLanguage({ browser: "EN-GB" })).toEqual({
      browser: "EN-GB",
      appLanguage: "en",
    });
  });

  it("resolves an English preference while preserving both stored identifiers", () => {
    expect(service.resolveLanguage({ browser: "de-DE", preferred: "EN-US" })).toEqual({
      browser: "de-DE",
      preferred: "EN-US",
      appLanguage: "en",
    });
  });
});
