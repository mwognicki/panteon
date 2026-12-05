import { Opt } from "@mikro-orm/core";
import { Check, Entity, Property } from "@mikro-orm/decorators/legacy";
import { BaseEntity } from "@panteon/gateway/shared/postgres/base.entity";

const SETTINGS_ID = "9e22a12b-3596-48c7-931c-4e792b2bf45d";

@Entity({ tableName: "signal_settings" })
@Check({ name: "signal_settings_singleton_check", expression: `id = '${SETTINGS_ID}'::uuid` })
export class SignalSettingsEntity extends BaseEntity {
  static readonly ID = SETTINGS_ID;

  override id = SETTINGS_ID;

  @Property({ type: "boolean", default: false })
  isEnabled: boolean & Opt = false;
}
