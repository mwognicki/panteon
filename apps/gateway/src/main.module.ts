import { ReflectMetadataProvider } from "@mikro-orm/decorators/legacy";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { PostgreSqlDriver } from "@mikro-orm/postgresql";
import { ApolloDriver, ApolloDriverConfig } from "@nestjs/apollo";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";
import { AppModule } from "@panteon/gateway/app/app.module";
import appConfig from "@panteon/gateway/config/app.config";
import postgresConfig from "@panteon/gateway/config/postgres.config";
import { InfrastructureModule } from "@panteon/gateway/infrastructure/infrastructure.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ".env",
    }),
    ConfigModule.forFeature(appConfig),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      graphiql: true,
      introspection: true,
    }),
    MikroOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(postgresConfig)],
      useFactory: (configService: ConfigService) => ({
        host: configService.getOrThrow("postgres.host"),
        port: configService.getOrThrow("postgres.port"),
        dbName: configService.getOrThrow("postgres.database"),
        user: configService.getOrThrow("postgres.username"),
        password: configService.getOrThrow("postgres.password"),
        driverOptions: configService.getOrThrow("postgres.driverOptions"),
        autoLoadEntities: true,
        metadataProvider: ReflectMetadataProvider,
        extensions: configService.get("postgres.extensions"),
        migrations: configService.get("postgres.migrations"),
      }),
      inject: [ConfigService],
      driver: PostgreSqlDriver,
    }),
    AppModule,
    InfrastructureModule,
  ],
})
export class MainModule {}
