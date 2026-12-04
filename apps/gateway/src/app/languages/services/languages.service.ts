import { Injectable } from "@nestjs/common";
import { LanguagesCatalogService } from "@panteon/gateway/app/languages/services/languages-catalog.service";
import { LanguageSortOrder } from "@panteon/gateway/app/languages/types/language-sort-order.enum";

@Injectable()
export class LanguagesService {
  constructor(private readonly catalog: LanguagesCatalogService) {}

  async getAvailableLanguages(order = LanguageSortOrder.ASC): Promise<readonly string[]> {
    const available = await this.catalog.getAvailableLanguages();
    const sorted = [...available].sort();
    return order === LanguageSortOrder.DESC ? sorted.reverse() : sorted;
  }
}
