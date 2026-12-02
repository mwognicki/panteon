import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import type { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import {
  IAuthenticationTokens,
  IAuthPrincipal,
  IJwtPayload,
} from "@panteon/gateway/infrastructure/auth/auth.types";
import { ctx } from "@panteon/gateway/shared/utils/context.utils";
import { StringUtils } from "@panteon/gateway/shared/utils/string.utils";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<IAuthPrincipal | null> {
    const user = await this.usersService.findOne({
      email,
    });
    if (!user || !user.password || !(await StringUtils.verify(password, user.password))) {
      return null;
    }

    return this.initializeAuthenticatedContext(user);
  }

  async validateAuthenticatedUser(payload: IJwtPayload): Promise<IAuthPrincipal | null> {
    const user = await this.usersService.findOne({ id: payload.sub });
    if (!user || user.email !== payload.email) {
      return null;
    }

    return this.initializeAuthenticatedContext(user);
  }

  private async initializeAuthenticatedContext(user: UserEntity): Promise<IAuthPrincipal> {
    const { appLanguage } = await this.usersService.resolveLanguage(user.language);
    const principal: IAuthPrincipal = { id: user.id, email: user.email };
    const context = ctx();
    context.appLanguage = appLanguage;
    context.user = principal;
    return principal;
  }

  async signTokens(principal: IAuthPrincipal): Promise<IAuthenticationTokens> {
    const payload: IJwtPayload = {
      sub: principal.id,
      email: principal.email,
    };

    const accessToken = await this.jwtService.signAsync(payload);
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow("auth.refreshToken.secret"),
      expiresIn: this.configService.getOrThrow("auth.refreshToken.expiresIn"),
    });

    const decodedAccessToken = this.jwtService.decode<{ exp: number; iat: number }>(accessToken);

    return {
      accessToken,
      tokenType: "Bearer",
      refreshToken,
      expiresIn: decodedAccessToken.exp - decodedAccessToken.iat,
    };
  }

  async refreshTokens(refreshToken: string): Promise<IAuthenticationTokens> {
    let payload: IJwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<IJwtPayload>(refreshToken, {
        secret: this.configService.getOrThrow("auth.refreshToken.secret"),
      });
    } catch {
      throw new UnauthorizedException();
    }

    const principal = await this.validateAuthenticatedUser(payload);
    if (!principal) {
      throw new UnauthorizedException();
    }

    return this.signTokens(principal);
  }
}
