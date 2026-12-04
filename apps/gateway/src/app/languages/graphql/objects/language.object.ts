import { Field, ObjectType } from "@nestjs/graphql";
import type { ILanguage } from "@panteon/gateway/app/languages/types/language.types";

@ObjectType("Language")
export class LanguageObject implements ILanguage {
  @Field({ description: "Two-letter ISO 639-1 language code." })
  iso2: string;
}
