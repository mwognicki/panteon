import { Opt } from "@mikro-orm/core";
import { Check, Entity, Property } from "@mikro-orm/decorators/legacy";
import { BaseEntity } from "@panteon/gateway/shared/postgres/base.entity";

// @llm One gateway-wide settings row is seeded by migration. This stable UUID
// identifies that singleton, not a user or the Signal sender account. The database
// check rejects additional identities; keep it stable across upgrades.
export const SIGNAL_APP_SETTINGS_ID = "9e22a12b-3596-48c7-931c-4e792b2bf45d";

@Entity({ tableName: "signal_settings" })
@Check({
  name: "signal_settings_singleton_check",
  expression: `id = '${SIGNAL_APP_SETTINGS_ID}'::uuid`,
})
export class SignalAppSettingsEntity extends BaseEntity {
  @Property({ type: "boolean", default: false })
  isEnabled: boolean & Opt;
}
