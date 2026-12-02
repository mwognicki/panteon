import { Reflector } from "@nestjs/core";

export const SkipUnitOfWork = Reflector.createDecorator<boolean>();
