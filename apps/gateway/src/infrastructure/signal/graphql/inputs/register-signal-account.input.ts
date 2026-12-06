import { Field, InputType } from "@nestjs/graphql";
import type { IRegisterSignalAccountDto } from "@panteon/gateway/infrastructure/signal/cqrs/commands/register-signal-account";
import {
  SIGNAL_CAPTCHA_MAX_LENGTH,
  SIGNAL_NO_NUL,
  SIGNAL_PHONE_NUMBER,
} from "@panteon/gateway/infrastructure/signal/validation/signal-provisioning.validation";
import { IsBoolean, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

@InputType()
export class RegisterSignalAccountInput implements IRegisterSignalAccountDto {
  @Field(() => String, {
    description:
      "Dedicated Gateway sender number in E.164 format, separate from user recipient identifiers.",
  })
  @Matches(SIGNAL_PHONE_NUMBER)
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
  @MaxLength(SIGNAL_CAPTCHA_MAX_LENGTH)
  @Matches(SIGNAL_NO_NUL)
  captchaToken?: string;
}
