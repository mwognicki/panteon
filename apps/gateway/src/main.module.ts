import { RequestContextModule } from "@medibloc/nestjs-request-context";
import { ReflectMetadataProvider } from "@mikro-orm/decorators/legacy";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { PostgreSqlDriver } from "@mikro-orm/postgresql";
import { ApolloDriver, ApolloDriverConfig } from "@nestjs/apollo";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { CqrsModule } from "@nestjs/cqrs";
import { GraphQLModule } from "@nestjs/graphql";
import { AppModule } from "@panteon/gateway/app/app.module";
import appConfig from "@panteon/gateway/config/app.config";
import corsConfig from "@panteon/gateway/config/cors.config";
import postgresConfig from "@panteon/gateway/config/postgres.config";
import { graphqlErrorFormatter } from "@panteon/gateway/infrastructure/graphql/graphql.error-formatter";
import { InfrastructureModule } from "@panteon/gateway/infrastructure/infrastructure.module";
import { AppRequestContext } from "@panteon/gateway/shared/context/app.request-context";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ".env",
    }),
    ConfigModule.forFeature(appConfig),
    ConfigModule.forFeature(corsConfig),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      autoTransformHttpErrors: false,
      formatError: graphqlErrorFormatter,
      graphiql: true,
      includeStacktraceInErrorResponses: false,
      introspection: true,
    }),
    CqrsModule.forRoot(),
    RequestContextModule.forRoot({
      contextClass: AppRequestContext,
      isGlobal: true,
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
