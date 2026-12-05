import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { LanguagesModule } from "@panteon/gateway/app/languages/languages.module";
import usersConfig from "@panteon/gateway/app/users/config/users.config";
import { UsersCommands } from "@panteon/gateway/app/users/cqrs/users.commands";
import { UsersQueries } from "@panteon/gateway/app/users/cqrs/users.queries";
import { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import { UsersResolvers } from "@panteon/gateway/app/users/graphql/users.resolvers";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";

@Module({
  imports: [
    MikroOrmModule.forFeature([UserEntity]),
    ConfigModule.forFeature(usersConfig),
    LanguagesModule,
  ],
  providers: [UsersService, ...UsersCommands, ...UsersQueries, ...UsersResolvers],
  exports: [UsersService],
})
export class UsersModule {}
