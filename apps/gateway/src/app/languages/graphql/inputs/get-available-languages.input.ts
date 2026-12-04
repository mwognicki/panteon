import { Field, InputType, registerEnumType } from "@nestjs/graphql";
import type { IGetAvailableLanguagesDto } from "@panteon/gateway/app/languages/cqrs/queries/get-available-languages";
import { LanguageSortOrder } from "@panteon/gateway/app/languages/types/language-sort-order.enum";
import { IsEnum, IsOptional } from "class-validator";

registerEnumType(LanguageSortOrder, {
  name: "LanguageSortOrder",
  description: "Ascending or descending sort direction.",
});

@InputType()
export class GetAvailableLanguagesInput implements IGetAvailableLanguagesDto {
  @Field(() => LanguageSortOrder, { nullable: true })
  @IsOptional()
  @IsEnum(LanguageSortOrder)
  order?: LanguageSortOrder;
}
