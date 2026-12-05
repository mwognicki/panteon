import type { EntityRepository } from "@mikro-orm/core";
import { MikroORM } from "@mikro-orm/core";
import { ReflectMetadataProvider } from "@mikro-orm/decorators/legacy";
import { PostgreSqlDriver } from "@mikro-orm/postgresql";
import { ConfigService } from "@nestjs/config";
import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";
import { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import { UpdateUserLocalizationInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-localization.input";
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
    expect(service.resolveCountry()).toBe("US");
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

  it("propagates a language-catalog lookup failure", async () => {
    const error = new Error("Language catalog unavailable");
    vi.spyOn(languages, "getAvailableLanguages").mockRejectedValue(error);
    await expect(service.resolveLanguage({ preferred: "pl" })).rejects.toBe(error);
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
      country: "GQ",
      email: "preferences@example.com",
      language: { browser: "pl", preferred: "en" },
      password: "unused-test-hash",
    });
  });

  it("changes language without changing browser language or country", () => {
    service.updateLocalization(user, { language: { preferred: "pl" } });
    expect(user.language).toMatchObject({ browser: "pl", preferred: "pl" });
    expect(user.country).toBe("GQ");
  });

  it("changes country without changing either language value", () => {
    service.updateLocalization(user, { country: "US" });
    expect(user.country).toBe("US");
    expect(user.language).toMatchObject({ browser: "pl", preferred: "en" });
  });

  it("preserves both preferences when their input fields are omitted", () => {
    service.updateLocalization(user, plainToInstance(UpdateUserLocalizationInput, {}));
    expect(user.language).toMatchObject({ browser: "pl", preferred: "en" });
    expect(user.country).toBe("GQ");
  });

  it("clears preferred language with explicit null and returns to browser language", async () => {
    service.updateLocalization(
      user,
      plainToInstance(UpdateUserLocalizationInput, { language: { preferred: null } }),
    );
    expect(user.language?.preferred).toBeUndefined();
    expect((await service.resolveLanguage(user.language)).app).toBe("pl");
    expect(user.country).toBe("GQ");
  });

  it("clears country with explicit null without changing language", () => {
    service.updateLocalization(
      user,
      plainToInstance(UpdateUserLocalizationInput, { country: null }),
    );
    expect(user.country).toBeUndefined();
    expect(service.resolveCountry(user.country)).toBe("US");
    expect(user.language?.preferred).toBe("en");
  });

  it("clears browser language without changing the preferred language or country", () => {
    service.updateLocalization(
      user,
      plainToInstance(UpdateUserLocalizationInput, { language: { browser: null } }),
    );
    expect(user.language).toMatchObject({ browser: undefined, preferred: "en" });
    expect(user.country).toBe("GQ");
  });

  it("sets country and preferred language together without changing browser language", () => {
    service.updateLocalization(user, { country: "US", language: { preferred: "pl" } });
    expect(user.country).toBe("US");
    expect(user.language).toMatchObject({ browser: "pl", preferred: "pl" });
  });

  it("clears the whole language setting with null while preserving country", async () => {
    service.updateLocalization(
      user,
      plainToInstance(UpdateUserLocalizationInput, { language: null }),
    );
    expect(user.language).toBeUndefined();
    expect((await service.resolveLanguage(user.language)).app).toBe("en");
    expect(user.country).toBe("GQ");
  });
});
