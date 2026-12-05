import type { EntityRepository } from "@mikro-orm/core";
import { MikroORM } from "@mikro-orm/core";
import { ReflectMetadataProvider } from "@mikro-orm/decorators/legacy";
import { PostgreSqlDriver } from "@mikro-orm/postgresql";
import { ConfigService } from "@nestjs/config";
import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";
import { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import { UpdateUserCountryInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-country.input";
import { UpdateUserLanguageInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-language.input";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { plainToInstance } from "class-transformer";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

describe("UsersService preference resolution", () => {
  let languages: LanguagesService;
  let service: UsersService;

  beforeEach(() => {
    languages = new LanguagesService();
    service = new UsersService(new ConfigService(), {} as EntityRepository<UserEntity>, languages);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves absent language and country independently to English and US", async () => {
    expect(await service.resolveLanguage()).toEqual({ app: "en" });
    expect(service.resolveCountry()).toEqual({ app: "US" });
  });

  it("resolves preferred Polish while preserving its language-only inputs", async () => {
    expect(await service.resolveLanguage({ preferred: "pl", browser: "en" })).toEqual({
      app: "pl",
      browser: "en",
      preferred: "pl",
    });
  });

  it("resolves Polish from the browser when no language is preferred", async () => {
    expect((await service.resolveLanguage({ browser: "pl" })).app).toBe("pl");
  });

  it("keeps preferred language ahead of browser language", async () => {
    expect((await service.resolveLanguage({ preferred: "en", browser: "pl" })).app).toBe("en");
  });

  it("retains default-language fallback for an unsupported preference", async () => {
    expect((await service.resolveLanguage({ preferred: "fr", browser: "pl" })).app).toBe("en");
  });

  it("retains default-language fallback for an unsupported browser language", async () => {
    expect((await service.resolveLanguage({ browser: "fr" })).app).toBe("en");
  });

  it("keeps the default language independent of catalog ordering", async () => {
    vi.spyOn(languages, "getAvailableLanguages").mockResolvedValue([
      { iso2: "pl" },
      { iso2: "en" },
    ]);
    expect(await service.resolveLanguage()).toEqual({ app: "en" });
  });

  it("uses the shared catalog to determine which requested languages are supported", async () => {
    vi.spyOn(languages, "getAvailableLanguages").mockResolvedValue([{ iso2: "en" }]);
    expect((await service.resolveLanguage({ preferred: "pl" })).app).toBe("en");
  });

  it("propagates a language-catalog failure without affecting country resolution", async () => {
    const error = new Error("Language catalog unavailable");
    vi.spyOn(languages, "getAvailableLanguages").mockRejectedValue(error);
    await expect(service.resolveLanguage({ preferred: "pl" })).rejects.toBe(error);
    expect(service.resolveCountry({ preferred: "GQ", browser: "US" }).app).toBe("GQ");
  });

  it("keeps a preferred country independent of translation availability", async () => {
    expect(service.resolveCountry({ preferred: "GQ", browser: "PL" })).toEqual({
      app: "GQ",
      browser: "PL",
      preferred: "GQ",
    });
    expect((await service.resolveLanguage({ preferred: "pl" })).app).toBe("pl");
  });

  it("uses the browser country when no country is preferred", () => {
    expect(service.resolveCountry({ browser: "GQ" }).app).toBe("GQ");
  });
});

describe("UsersService preference updates", () => {
  let orm: MikroORM<PostgreSqlDriver>;
  let service: UsersService;
  let user: UserEntity;

  beforeAll(async () => {
    orm = await MikroORM.init({
      dbName: "user-preference-tests",
      driver: PostgreSqlDriver,
      entities: [UserEntity],
      metadataProvider: ReflectMetadataProvider,
    });
  });

  afterAll(async () => {
    await orm.close(true);
  });

  beforeEach(() => {
    const repository = orm.em.fork().getRepository(UserEntity);
    service = new UsersService(new ConfigService(), repository, new LanguagesService());
    user = repository.create({
      country: { browser: "PL", preferred: "GQ" },
      email: "preferences@example.com",
      language: { browser: "pl", preferred: "en" },
      password: "unused-test-hash",
    });
  });

  it("changes language without changing browser language or either country value", () => {
    service.updateLanguage(user, { preferred: "pl" });
    expect(user.language).toMatchObject({ browser: "pl", preferred: "pl" });
    expect(user.country).toMatchObject({ browser: "PL", preferred: "GQ" });
  });

  it("changes country without changing browser country or either language value", () => {
    service.updateCountry(user, { preferred: "US" });
    expect(user.country).toMatchObject({ browser: "PL", preferred: "US" });
    expect(user.language).toMatchObject({ browser: "pl", preferred: "en" });
  });

  it("preserves both preferences when their input fields are omitted", () => {
    service.updateLanguage(user, plainToInstance(UpdateUserLanguageInput, {}));
    service.updateCountry(user, plainToInstance(UpdateUserCountryInput, {}));
    expect(user.language).toMatchObject({ browser: "pl", preferred: "en" });
    expect(user.country).toMatchObject({ browser: "PL", preferred: "GQ" });
  });

  it("clears preferred language with explicit null and returns to browser language", async () => {
    service.updateLanguage(user, plainToInstance(UpdateUserLanguageInput, { preferred: null }));
    expect(user.language?.preferred).toBeUndefined();
    expect((await service.resolveLanguage(user.language)).app).toBe("pl");
    expect(user.country?.preferred).toBe("GQ");
  });

  it("clears preferred country with explicit null and returns to browser country", () => {
    service.updateCountry(user, plainToInstance(UpdateUserCountryInput, { preferred: null }));
    expect(user.country?.preferred).toBeUndefined();
    expect(service.resolveCountry(user.country).app).toBe("PL");
    expect(user.language?.preferred).toBe("en");
  });

  it("clears browser values without removing explicit preferences", () => {
    service.updateLanguage(user, plainToInstance(UpdateUserLanguageInput, { browser: null }));
    service.updateCountry(user, plainToInstance(UpdateUserCountryInput, { browser: null }));
    expect(user.language).toMatchObject({ browser: undefined, preferred: "en" });
    expect(user.country).toMatchObject({ browser: undefined, preferred: "GQ" });
  });
});
