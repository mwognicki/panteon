import { Module } from "@nestjs/common";
import { CountriesModule } from "@panteon/gateway/app/countries/countries.module";
import { LanguagesModule } from "@panteon/gateway/app/languages/languages.module";
import { UsersModule } from "@panteon/gateway/app/users/users.module";

@Module({
  imports: [CountriesModule, LanguagesModule, UsersModule],
})
export class AppModule {}
