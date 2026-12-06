import { Field, InputType } from "@nestjs/graphql";
import type { IRegisterSignalAppAccountDto } from "@panteon/gateway/infrastructure/signal-app/cqrs/commands/register-signal-app-account";
import {
  SIGNAL_APP_CAPTCHA_MAX_LENGTH,
  SIGNAL_APP_NO_NUL,
  SIGNAL_APP_PHONE_NUMBER,
} from "@panteon/gateway/infrastructure/signal-app/validation/validate-signal-app-account-input.validation";
import { IsBoolean, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

@InputType()
export class RegisterSignalAppAccountInput implements IRegisterSignalAppAccountDto {
  @Field(() => String, {
    description:
      "Dedicated Gateway sender number in E.164 format, separate from user recipient identifiers.",
  })
  @Matches(SIGNAL_APP_PHONE_NUMBER)
  phoneNumber: string;

  @Field(() => Boolean, {
    nullable: true,
    description:
      "Request voice verification instead of SMS; Signal requires an earlier SMS attempt.",
  })
  @IsOptional()
  @IsBoolean()
  isVoice?: boolean;

  @Field(() => String, {
    nullable: true,
    description: "Registration CAPTCHA token obtained from Signal, if required.",
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(SIGNAL_APP_CAPTCHA_MAX_LENGTH)
  @Matches(SIGNAL_APP_NO_NUL)
  captchaToken?: string;
}
