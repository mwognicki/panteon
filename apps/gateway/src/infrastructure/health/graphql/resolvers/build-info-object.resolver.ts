import { Query, Resolver } from "@nestjs/graphql";
import BUILD_METADATA from "@panteon/gateway/build-metadata.json";
import { BuildInfoObject } from "@panteon/gateway/infrastructure/health/graphql/objects/build-info.object";

@Resolver(() => BuildInfoObject)
export class BuildInfoObjectResolver {
  @Query(() => BuildInfoObject)
  buildInfo(): BuildInfoObject {
    return BUILD_METADATA;
  }
}
