import { Field, GraphQLISODateTime, Int, ObjectType, registerEnumType } from "@nestjs/graphql";
import {
  SignalMaintenanceOutcome,
  SignalSnapshotStatus,
} from "@panteon/gateway/infrastructure/signal/types/signal-diagnostics.enum";
import type { ISignalDiagnostics } from "@panteon/gateway/infrastructure/signal/types/signal.types";

registerEnumType(SignalSnapshotStatus, { name: "SignalSnapshotStatus" });
registerEnumType(SignalMaintenanceOutcome, { name: "SignalMaintenanceOutcome" });

@ObjectType("SignalDiagnostics")
export class SignalDiagnosticsObject implements ISignalDiagnostics {
  @Field(() => SignalSnapshotStatus, {
    description: "Availability of the validated persisted maintenance snapshot.",
  })
  snapshotStatus: SignalSnapshotStatus;

  @Field(() => GraphQLISODateTime, { nullable: true })
  lastAttemptAt?: Date;

  @Field(() => GraphQLISODateTime, {
    nullable: true,
    description: "Last successful bounded receive, not a claim of current connectivity.",
  })
  lastSuccessAt?: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  nextAttemptAt?: Date;

  @Field(() => SignalMaintenanceOutcome, { nullable: true })
  outcome?: SignalMaintenanceOutcome;

  @Field(() => Int, {
    nullable: true,
    description: "CLI/wrapper exit code from the last completed maintenance attempt.",
  })
  exitCode?: number;
}
