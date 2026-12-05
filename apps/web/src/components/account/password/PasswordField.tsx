import { Field, IconButton, Input, InputGroup } from "@chakra-ui/react";
import { useLingui } from "@lingui/react/macro";
import type { TUpdateUserPasswordInput } from "@panteon/web/generated/graphql";
import type { ChangeEvent, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { LuEye, LuEyeOff } from "react-icons/lu";

interface IPasswordFieldProps {
  label: string;
  value: string;
  registration: UseFormRegisterReturn<keyof TUpdateUserPasswordInput>;
  autoComplete: "current-password" | "new-password";
  isDisabled: boolean;
  minLength?: number;
  error?: string;
  children?: ReactNode;
}

export function PasswordField({
  label,
  value,
  registration,
  autoComplete,
  isDisabled,
  minLength,
  error,
  children,
}: Readonly<IPasswordFieldProps>) {
  const { t } = useLingui();
  const [isVisible, setVisible] = useState(false);
  const hasValue = value.length > 0;

  useEffect(() => {
    if (!value) setVisible(false);
  }, [value]);

  function toggle() {
    setVisible((visible) => !visible);
  }

  async function change(event: ChangeEvent<HTMLInputElement>) {
    if (!event.target.value) setVisible(false);
    await registration.onChange(event);
  }

  return (
    <Field.Root required invalid={Boolean(error)}>
      <Field.Label>{label}</Field.Label>
      <InputGroup
        endElement={
          hasValue && (
            <IconButton
              type="button"
              variant="ghost"
              size="xs"
              disabled={isDisabled}
              aria-label={isVisible ? t`Hide password` : t`Show password`}
              aria-pressed={isVisible}
              onClick={toggle}
            >
              {isVisible ? <LuEyeOff /> : <LuEye />}
            </IconButton>
          )
        }
      >
        <Input
          {...registration}
          onChange={change}
          type={hasValue && isVisible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          disabled={isDisabled}
          size="lg"
        />
      </InputGroup>
      <Field.ErrorText>{error}</Field.ErrorText>
      {children}
    </Field.Root>
  );
}
