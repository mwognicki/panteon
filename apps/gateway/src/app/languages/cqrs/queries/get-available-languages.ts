import type { IQueryHandler } from "@nestjs/cqrs";
import { QueryHandler } from "@nestjs/cqrs";
import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";
import { LanguageSortOrder } from "@panteon/gateway/app/languages/types/language-sort-order.enum";
import type { ILanguage } from "@panteon/gateway/app/languages/types/language.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";

export interface IGetAvailableLanguagesDto {
  order?: LanguageSortOrder;
}

export class GetAvailableLanguages extends Operation<IGetAvailableLanguagesDto> {}

@QueryHandler(GetAvailableLanguages)
export class GetAvailableLanguagesHandler
  implements IQueryHandler<GetAvailableLanguages, readonly ILanguage[]>
{
  constructor(private readonly languagesService: LanguagesService) {}

  async execute({ dto }: GetAvailableLanguages): Promise<readonly ILanguage[]> {
    return this.languagesService.getAvailableLanguages(dto.order ?? LanguageSortOrder.ASC);
  }
}
