import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { IAuthPrincipal, IJwtPayload } from "@panteon/gateway/infrastructure/auth/auth.types";
import { AuthService } from "@panteon/gateway/infrastructure/auth/services/auth.service";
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
    return this.authService.validateAuthenticatedUser(payload);
  }
}
