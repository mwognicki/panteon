import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";
import { LanguageSortOrder } from "@panteon/gateway/app/languages/types/language-sort-order.enum";
import { describe, expect, it } from "vitest";

describe("LanguagesService", () => {
  const service = new LanguagesService();

  it("offers English and Polish in ascending order", async () => {
    expect(await service.getAvailableLanguages(LanguageSortOrder.ASC)).toEqual([
      { iso2: "en" },
      { iso2: "pl" },
    ]);
  });

  it("offers English and Polish in descending order", async () => {
    expect(await service.getAvailableLanguages(LanguageSortOrder.DESC)).toEqual([
      { iso2: "pl" },
      { iso2: "en" },
    ]);
  });
});
