import { PrimaryKey, Property } from "@mikro-orm/decorators/legacy";
import { UuidUtils } from "@panteon/gateway/shared/utils/uuid.utils";

export abstract class BaseEntity {
  @PrimaryKey({
    type: "uuid",
  })
  id: string = UuidUtils.v4();

  @Property()
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
