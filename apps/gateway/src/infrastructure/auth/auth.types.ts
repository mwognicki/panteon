import { IAuthUser } from "@panteon/gateway/shared/context/app.request-context";

export interface IRequestUser {
  id: string;
  email: string;
}

export interface IAuthPrincipal extends IAuthUser {}

export interface IJwtPayload {
  sub: string;
  email: string;
}

export interface IAuthenticationTokens {
  accessToken: string;
  tokenType: "Bearer";
  refreshToken: string;
  expiresIn: number;
}
