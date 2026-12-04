import type { LanguageSortOrder } from "@panteon/gateway/app/languages/types/language-sort-order.enum";

export class GetAvailableLanguages {
  constructor(public readonly order: LanguageSortOrder) {}
}
