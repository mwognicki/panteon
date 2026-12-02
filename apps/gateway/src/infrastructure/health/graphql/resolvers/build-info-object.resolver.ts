import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { Query, Resolver } from "@nestjs/graphql";
import { BuildInfoObject } from "@panteon/gateway/infrastructure/health/graphql/objects/build-info.object";

@Resolver(() => BuildInfoObject)
export class BuildInfoObjectResolver {
  @Query(() => BuildInfoObject)
  async buildInfo(): Promise<BuildInfoObject> {
    try {
      const metadata = await readFile(
        resolve(__dirname, "../../../../build-metadata.json"),
        "utf8",
      );
      return JSON.parse(metadata);
    } catch {
      return { version: "unknown", sourceSha: "unknown" };
    }
  }
}
