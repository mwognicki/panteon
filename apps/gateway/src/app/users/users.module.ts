import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Module } from "@nestjs/common";
import { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";

@Module({
  imports: [MikroOrmModule.forFeature([UserEntity])],
})
export class UsersModule {}
