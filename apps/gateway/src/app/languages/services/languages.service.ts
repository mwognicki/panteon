import { Injectable } from "@nestjs/common";
import { LanguageSortOrder } from "@panteon/gateway/app/languages/types/language-sort-order.enum";
import type { ILanguage } from "@panteon/gateway/app/languages/types/language.types";

@Injectable()
export class LanguagesService {
  async getAvailableLanguages(order: LanguageSortOrder): Promise<readonly ILanguage[]> {
    const available = await this.loadAvailableLanguages();
    const sorted = [...available].sort();
    return (order === LanguageSortOrder.DESC ? sorted.reverse() : sorted).map((code) => ({ code }));
  }

  // @llm Replace only this lookup when a translation provider is available;
  // keep its asynchronous contract and two-letter language codes.
  private async loadAvailableLanguages(): Promise<readonly string[]> {
    return Promise.resolve(["en"]);
  }
}
