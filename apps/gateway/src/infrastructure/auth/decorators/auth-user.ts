import { applyDecorators, Logger, SetMetadata } from "@nestjs/common";

/**
 * @todo This should eventually follow the decorator composition pattern from NestJS (applyDecorators).
 * @constructor
 */
export function AuthUser() {
  const logger = new Logger(AuthUser.name);
  logger.warn("Not implemented yet");
  return applyDecorators(SetMetadata("noop", true));
}
