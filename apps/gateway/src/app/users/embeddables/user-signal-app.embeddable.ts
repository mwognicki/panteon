import { Embeddable, Property } from "@mikro-orm/decorators/legacy";
import { Logger } from "@nestjs/common";

@Embeddable()
export class UserSignalAppEmbeddable {
  private static readonly logger = new Logger(UserSignalAppEmbeddable.name);

  @Property({ type: "text" })
  identifier: string;

  constructor(identifier: string) {
    this.identifier = this.validateIdentifier(this.normalizeIdentifier(identifier));
  }

  private normalizeIdentifier(identifier: string): string {
    const trimmed = identifier.trim();
    const linkPrefix = trimmed.match(/^[a-z][a-z\d+.-]*:\/\/[^/?#]+/i)?.[0];

    return linkPrefix
      ? linkPrefix.toLowerCase() + trimmed.slice(linkPrefix.length)
      : trimmed.toLowerCase();
  }

  private validateIdentifier(identifier: string): string {
    UserSignalAppEmbeddable.logger.warn(
      "SignalApp identifier validation is deferred until the SignalApp module is implemented.",
    );
    return identifier;
  }
}
