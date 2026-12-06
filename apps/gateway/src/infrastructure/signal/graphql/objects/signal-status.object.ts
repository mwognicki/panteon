import { Field, ObjectType } from "@nestjs/graphql";
import type { ISignalStatus } from "@panteon/gateway/infrastructure/signal/types/signal.types";

@ObjectType("SignalStatus")
export class SignalStatusObject implements ISignalStatus {
  @Field(() => Boolean, {
    description:
      "Persisted gateway-wide sending preference, independent of client availability and recipient setup.",
  })
  isEnabled: boolean;

  @Field(() => Boolean, {
    description:
      "Whether the configured CLI path names an executable file. Does not assert registration or connectivity.",
  })
  isCliAvailable: boolean;
}
