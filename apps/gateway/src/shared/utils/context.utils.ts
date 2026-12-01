import { RequestContext } from "@medibloc/nestjs-request-context";
import { AppRequestContext } from "@panteon/gateway/shared/context/app.request-context";

export function ctx() {
  return RequestContext.get<AppRequestContext>();
}

export class ContextUtils {
  static get() {
    return ctx();
  }

  static user() {
    const user = ContextUtils.get().user;
    if (!user) {
      throw new Error("User not found");
    }
    return user;
  }
}
