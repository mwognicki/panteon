import { Injectable } from "@nestjs/common";
import { LanguageSortOrder } from "@panteon/gateway/app/languages/types/language-sort-order.enum";

@Injectable()
export class LanguagesService {
  async getAvailableLanguages(order = LanguageSortOrder.ASC): Promise<readonly string[]> {
    const available = await this.loadAvailableLanguages();
    const sorted = [...available].sort();
    return order === LanguageSortOrder.DESC ? sorted.reverse() : sorted;
  }

  // @llm Replace only this lookup when a translation provider is available;
  // keep its asynchronous contract and two-letter language codes.
  private loadAvailableLanguages(): Promise<readonly string[]> {
    return Promise.resolve(["en"]);
  }
}
