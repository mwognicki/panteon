import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";
import { LanguageSortOrder } from "@panteon/gateway/app/languages/types/language-sort-order.enum";
import { describe, expect, it } from "vitest";

describe("LanguagesService", () => {
  it.each([
    { order: undefined, expected: ["de", "en", "pl"] },
    { order: LanguageSortOrder.ASC, expected: ["de", "en", "pl"] },
    { order: LanguageSortOrder.DESC, expected: ["pl", "en", "de"] },
  ])("sorts by $order without changing catalog data", async ({ order, expected }) => {
    const available = Object.freeze(["pl", "de", "en"]);
    const service = new LanguagesService({
      getAvailableLanguages: () => Promise.resolve(available),
    });

    expect(await service.getAvailableLanguages(order)).toEqual(expected);
  });
});
