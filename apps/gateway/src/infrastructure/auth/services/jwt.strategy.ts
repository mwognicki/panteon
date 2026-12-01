import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { IAuthPrincipal, IJwtPayload } from "@panteon/gateway/infrastructure/auth/auth.types";
import { AuthService } from "@panteon/gateway/infrastructure/auth/services/auth.service";
import { ctx } from "@panteon/gateway/shared/utils/context.utils";
import { ExtractJwt, Strategy } from "passport-jwt";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow("auth.accessToken.secret"),
    });
  }

  async validate(payload: IJwtPayload): Promise<IAuthPrincipal | null> {
    const user = await this.authService.validateAuthenticatedUser(payload);
    if (!user) {
      return null;
    }
    ctx().user = user;
    return user;
  }
}
