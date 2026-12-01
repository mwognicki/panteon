import { ExecutionContext, Injectable } from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";
import { AuthGuard } from "@nestjs/passport";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";
import type { Request } from "express";

@Injectable()
export class GraphqlJwtGuard extends AuthGuard("jwt") {
  getRequest(context: ExecutionContext): Request {
    return GqlExecutionContext.create(context).getContext<{ req: Request }>().req;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType<string>() !== "graphql") {
      return true;
    }

    await super.canActivate(context);
    return ContextUtils.get().user !== undefined;
  }
}
