import { QueryBus } from "@nestjs/cqrs";
import { Args, Query, registerEnumType, Resolver } from "@nestjs/graphql";
import { GetAvailableLanguages } from "@panteon/gateway/app/languages/cqrs/queries/get-available-languages.query";
import { LanguageSortOrder } from "@panteon/gateway/app/languages/types/language-sort-order.enum";
import { AuthUser } from "@panteon/gateway/infrastructure/auth/decorators/auth-user";

registerEnumType(LanguageSortOrder, {
  name: "LanguageSortOrder",
  description: "Alphabetical ordering of language codes.",
});

@AuthUser()
@Resolver()
export class LanguagesResolver {
  constructor(private readonly queryBus: QueryBus) {}

  @Query(() => [String], {
    description: "Available translation languages as two-letter ISO 639-1 codes.",
  })
  availableLanguages(
    @Args("order", {
      type: () => LanguageSortOrder,
      nullable: true,
      defaultValue: LanguageSortOrder.ASC,
    })
    order?: LanguageSortOrder,
  ): Promise<readonly string[]> {
    return this.queryBus.execute(new GetAvailableLanguages(order ?? LanguageSortOrder.ASC));
  }
}
