import { Field, InputType } from "@nestjs/graphql";
import type { IVerifySignalAppAccountDto } from "@panteon/gateway/infrastructure/signal-app/cqrs/commands/verify-signal-app-account";
import {
  SIGNAL_APP_NO_NUL,
  SIGNAL_APP_PIN_MAX_LENGTH,
  SIGNAL_APP_VERIFICATION_CODE,
} from "@panteon/gateway/infrastructure/signal-app/validation/validate-signal-app-account-input.validation";
import { IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

@InputType()
export class VerifySignalAppAccountInput implements IVerifySignalAppAccountDto {
  @Field(() => String, {
    description:
      "Six-digit SMS/voice code; a single hyphen between the two groups of three digits is accepted.",
  })
  @Matches(SIGNAL_APP_VERIFICATION_CODE)
  verificationCode: string;

  @Field(() => String, {
    nullable: true,
    description: "Existing Signal registration-lock PIN, if required.",
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(SIGNAL_APP_PIN_MAX_LENGTH)
  @Matches(SIGNAL_APP_NO_NUL)
  pin?: string;
}
