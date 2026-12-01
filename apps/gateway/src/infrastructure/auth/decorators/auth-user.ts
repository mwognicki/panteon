import { applyDecorators, UseGuards } from "@nestjs/common";
import { GraphqlJwtGuard } from "@panteon/gateway/infrastructure/auth/guards/graphql-jwt.guard";

export function AuthUser() {
  return applyDecorators(UseGuards(GraphqlJwtGuard));
}
