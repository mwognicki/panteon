import { Module } from "@nestjs/common";
import { GetAvailableLanguagesHandler } from "@panteon/gateway/app/languages/cqrs/queries/get-available-languages.handler";
import { LanguagesResolver } from "@panteon/gateway/app/languages/graphql/resolvers/languages.resolver";
import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";

@Module({
  providers: [LanguagesService, GetAvailableLanguagesHandler, LanguagesResolver],
  exports: [LanguagesService],
})
export class LanguagesModule {}
