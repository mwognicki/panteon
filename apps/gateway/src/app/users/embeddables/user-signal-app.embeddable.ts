import { Embeddable, Property } from "@mikro-orm/decorators/legacy";

@Embeddable()
export class UserSignalAppEmbeddable {
  @Property({ type: "text" })
  identifier: string;
}
