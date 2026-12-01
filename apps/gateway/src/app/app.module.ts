import { Module } from "@nestjs/common";
import { UsersModule } from "@panteon/gateway/app/users/users.module";

@Module({
  imports: [UsersModule],
})
export class AppModule {}
