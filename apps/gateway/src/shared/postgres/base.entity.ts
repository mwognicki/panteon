import { Opt } from "@mikro-orm/core";
import { PrimaryKey, Property } from "@mikro-orm/decorators/legacy";
import { DateUtils } from "@panteon/gateway/shared/utils/date.utils";
import { UuidUtils } from "@panteon/gateway/shared/utils/uuid.utils";

export abstract class BaseEntity {
  @PrimaryKey({
    type: "uuid",
  })
  id: string = UuidUtils.v4();

  @Property({
    type: "timestamptz",
    onCreate: () => DateUtils.now(),
  })
  createdAt: Date & Opt;

  @Property({
    type: "timestamptz",
    onCreate: () => DateUtils.now(),
    onUpdate: () => DateUtils.now(),
  })
  updatedAt: Date & Opt;
}
