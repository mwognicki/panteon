import { UnauthorizedException } from "@nestjs/common";
import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { IAuthenticationTokens } from "@panteon/gateway/infrastructure/auth/auth.types";
import { AuthService } from "@panteon/gateway/infrastructure/auth/services/auth.service";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";

export interface ILoginWithPasswordDto {
  email: string;
  password: string;
}

export class LoginWithPassword extends Operation<ILoginWithPasswordDto> {}

@CommandHandler(LoginWithPassword)
export class LoginWithPasswordHandler implements ICommandHandler<
  LoginWithPassword,
  IAuthenticationTokens
> {
  constructor(private readonly authService: AuthService) {}

  async execute({ dto }: LoginWithPassword) {
    const principal = await this.authService.validateUser(dto.email, dto.password);
    if (!principal) {
      throw new UnauthorizedException();
    }
    return this.authService.signTokens(principal);
  }
}
