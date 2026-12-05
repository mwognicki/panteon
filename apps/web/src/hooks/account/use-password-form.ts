import { useLingui } from "@lingui/react/macro";
import type { IPasswordFormProps } from "@panteon/web/components/account/password/PasswordForm";
import type { TUpdateUserPasswordInput } from "@panteon/web/generated/graphql";
import { isPasswordStrongEnough } from "@panteon/web/lib/password-validation";
import { useHydrated } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";

export function usePasswordForm({ onSubmit, isPending, isDisabled }: Readonly<IPasswordFormProps>) {
  const { t } = useLingui();
  const isHydrated = useHydrated();
  const {
    control,
    register,
    getValues,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<TUpdateUserPasswordInput>({
    defaultValues: { currentPassword: "", newPassword: "", newPasswordConfirmation: "" },
  });
  const values = useWatch({ control });
  const isBusy = isPending || isSubmitting;
  const isInactive = !isHydrated || isBusy || isDisabled;
  const isComplete = Boolean(
    values.currentPassword && values.newPassword && values.newPasswordConfirmation,
  );

  async function submit(input: TUpdateUserPasswordInput) {
    if (isInactive) return;
    try {
      await onSubmit(input);
    } catch {
      // The parent displays mutation errors.
    } finally {
      reset();
    }
  }

  function validateNewPassword(value: string) {
    return (
      isPasswordStrongEnough(value) ||
      t`Use at least 8 characters with uppercase and lowercase letters, a number, and a symbol.`
    );
  }

  function validatePasswordConfirmation(value: string) {
    return value === getValues("newPassword") || t`Passwords do not match.`;
  }

  return {
    register,
    values,
    errors,
    isBusy,
    isInactive,
    isComplete,
    validateNewPassword,
    validatePasswordConfirmation,
    submit: handleSubmit(submit),
  };
}
