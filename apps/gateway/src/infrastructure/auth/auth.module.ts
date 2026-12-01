import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { UsersModule } from "@panteon/gateway/app/users/users.module";
import authConfig from "@panteon/gateway/infrastructure/auth/config/auth.config";
import { AuthCommands } from "@panteon/gateway/infrastructure/auth/cqrs/auth.commands";
import { AuthResolvers } from "@panteon/gateway/infrastructure/auth/graphql/auth.resolvers";
import { GraphqlJwtGuard } from "@panteon/gateway/infrastructure/auth/guards/graphql-jwt.guard";
import { AuthService } from "@panteon/gateway/infrastructure/auth/services/auth.service";
import { JwtStrategy } from "@panteon/gateway/infrastructure/auth/services/jwt.strategy";

@Module({
  imports: [
    ConfigModule.forFeature(authConfig),
    JwtModule.registerAsync({
      imports: [ConfigModule.forFeature(authConfig)],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow("auth.accessToken.secret"),
        signOptions: {
          expiresIn: configService.getOrThrow("auth.accessToken.expiresIn"),
        },
      }),
    }),
    UsersModule,
  ],
  providers: [
    AuthService,
    JwtStrategy,
    GraphqlJwtGuard,
    ...AuthCommands,
    ...AuthResolvers,
  ],
  exports: [AuthService],
})
export class AuthModule {}
