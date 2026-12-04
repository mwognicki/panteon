import { Module } from "@nestjs/common";
import { GetAvailableLanguagesHandler } from "@panteon/gateway/app/languages/cqrs/queries/get-available-languages";
import { LanguageObjectResolver } from "@panteon/gateway/app/languages/graphql/resolvers/language-object.resolver";
import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";

@Module({
  providers: [LanguagesService, GetAvailableLanguagesHandler, LanguageObjectResolver],
  exports: [LanguagesService],
})
export class LanguagesModule {}
