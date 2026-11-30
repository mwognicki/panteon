import { ApolloDriver, ApolloDriverConfig } from "@nestjs/apollo";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";
import { AppModule } from "@panteon/gateway/app/app.module";
import appConfig from "@panteon/gateway/config/app.config";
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
    AppModule,
    InfrastructureModule,
  ],
})
export class MainModule {}
