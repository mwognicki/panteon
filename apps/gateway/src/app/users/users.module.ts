import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import usersConfig from "@panteon/gateway/app/users/config/users.config";
import { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";

@Module({
  imports: [
    MikroOrmModule.forFeature([UserEntity]),
    ConfigModule.forFeature(usersConfig),
  ],
  providers: [UsersService],
})
export class UsersModule {}
