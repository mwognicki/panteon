import { Field, InputType } from "@nestjs/graphql";
import type { IVerifySignalAccountDto } from "@panteon/gateway/infrastructure/signal/cqrs/commands/verify-signal-account";
import {
  SIGNAL_NO_NUL,
  SIGNAL_PIN_MAX_LENGTH,
  SIGNAL_VERIFICATION_CODE,
} from "@panteon/gateway/infrastructure/signal/validation/signal-provisioning.validation";
import { IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

@InputType()
export class VerifySignalAccountInput implements IVerifySignalAccountDto {
  @Field(() => String, {
    description:
      "Six-digit SMS/voice code; a single hyphen between the two groups of three digits is accepted.",
  })
  @Matches(SIGNAL_VERIFICATION_CODE)
  verificationCode: string;

  @Field(() => String, {
    nullable: true,
    description: "Existing Signal registration-lock PIN, if required.",
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(SIGNAL_PIN_MAX_LENGTH)
  @Matches(SIGNAL_NO_NUL)
  pin?: string;
}
