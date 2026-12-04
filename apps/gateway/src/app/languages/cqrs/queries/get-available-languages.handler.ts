import type { IQueryHandler } from "@nestjs/cqrs";
import { QueryHandler } from "@nestjs/cqrs";
import { GetAvailableLanguages } from "@panteon/gateway/app/languages/cqrs/queries/get-available-languages.query";
import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";

@QueryHandler(GetAvailableLanguages)
export class GetAvailableLanguagesHandler
  implements IQueryHandler<GetAvailableLanguages, readonly string[]>
{
  constructor(private readonly languagesService: LanguagesService) {}

  execute({ order }: GetAvailableLanguages): Promise<readonly string[]> {
    return this.languagesService.getAvailableLanguages(order);
  }
}
