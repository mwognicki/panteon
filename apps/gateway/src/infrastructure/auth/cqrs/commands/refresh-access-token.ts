import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { IAuthenticationTokens } from "@panteon/gateway/infrastructure/auth/auth.types";
import { AuthService } from "@panteon/gateway/infrastructure/auth/services/auth.service";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";

export interface IRefreshAccessTokenDto {
  refreshToken: string;
}

export class RefreshAccessToken extends Operation<IRefreshAccessTokenDto> {}

@CommandHandler(RefreshAccessToken)
export class RefreshAccessTokenHandler implements ICommandHandler<
  RefreshAccessToken,
  IAuthenticationTokens
> {
  constructor(private readonly authService: AuthService) {}

  async execute({ dto }: RefreshAccessToken) {
    return this.authService.refreshTokens(dto.refreshToken);
  }
}
