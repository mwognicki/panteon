import { QueryBus } from "@nestjs/cqrs";
import { Args, Query, Resolver } from "@nestjs/graphql";
import { GetAvailableLanguages } from "@panteon/gateway/app/languages/cqrs/queries/get-available-languages";
import { GetAvailableLanguagesInput } from "@panteon/gateway/app/languages/graphql/inputs/get-available-languages.input";
import { LanguageObject } from "@panteon/gateway/app/languages/graphql/objects/language.object";

@Resolver(() => LanguageObject)
export class LanguageObjectResolver {
  constructor(private readonly queryBus: QueryBus) {}

  @Query(() => [LanguageObject], { description: "Available translation languages." })
  async availableLanguages(
    @Args("getAvailableLanguagesInput", {
      type: () => GetAvailableLanguagesInput,
      nullable: true,
    })
    dto?: GetAvailableLanguagesInput,
  ): Promise<readonly LanguageObject[]> {
    return this.queryBus.execute(new GetAvailableLanguages(dto ?? {}));
  }
}
