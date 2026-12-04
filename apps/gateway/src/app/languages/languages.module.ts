import { Module } from "@nestjs/common";
import { LanguagesCatalogService } from "@panteon/gateway/app/languages/services/languages-catalog.service";
import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";

@Module({
  providers: [LanguagesCatalogService, LanguagesService],
  exports: [LanguagesService],
})
export class LanguagesModule {}
