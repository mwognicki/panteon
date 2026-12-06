import { Field, GraphQLISODateTime, Int, ObjectType, registerEnumType } from "@nestjs/graphql";
import {
  SignalAppMaintenanceOutcome,
  SignalAppSnapshotStatus,
} from "@panteon/gateway/infrastructure/signal-app/types/signal-app-diagnostics.enum";
import type { ISignalAppStatus } from "@panteon/gateway/infrastructure/signal-app/types/signal-app.types";

registerEnumType(SignalAppSnapshotStatus, { name: "SignalAppSnapshotStatus" });
registerEnumType(SignalAppMaintenanceOutcome, { name: "SignalAppMaintenanceOutcome" });

@ObjectType("SignalApp")
export class SignalAppObject implements ISignalAppStatus {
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

  @Field(() => SignalAppSnapshotStatus, {
    description: "Availability of the validated persisted maintenance snapshot.",
  })
  snapshotStatus: SignalAppSnapshotStatus;

  @Field(() => GraphQLISODateTime, { nullable: true })
  lastAttemptAt?: Date;

  @Field(() => GraphQLISODateTime, {
    nullable: true,
    description: "Last successful bounded receive, not a claim of current connectivity.",
  })
  lastSuccessAt?: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  nextAttemptAt?: Date;

  @Field(() => SignalAppMaintenanceOutcome, { nullable: true })
  maintenanceOutcome?: SignalAppMaintenanceOutcome;

  @Field(() => Int, {
    nullable: true,
    description: "CLI/wrapper exit code from the last completed maintenance attempt.",
  })
  exitCode?: number;
}
