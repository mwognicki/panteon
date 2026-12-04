import { Injectable } from "@nestjs/common";

@Injectable()
export class LanguagesCatalogService {
  // @llm Replace only this lookup when a translation provider is available;
  // keep its asynchronous contract and two-letter language codes.
  getAvailableLanguages(): Promise<readonly string[]> {
    return Promise.resolve(["en"]);
  }
}
