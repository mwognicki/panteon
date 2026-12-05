import { Module } from "@nestjs/common";
import { LanguagesModule } from "@panteon/gateway/app/languages/languages.module";
import { UsersModule } from "@panteon/gateway/app/users/users.module";

@Module({
  imports: [LanguagesModule, UsersModule],
})
export class AppModule {}
