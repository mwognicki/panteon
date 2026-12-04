import { Module } from "@nestjs/common";
import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";

@Module({
  providers: [LanguagesService],
  exports: [LanguagesService],
})
export class LanguagesModule {}
