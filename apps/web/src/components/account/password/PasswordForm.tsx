import { Alert, Field, Flex, SimpleGrid, Stack } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { AccountSaveButton } from "@panteon/web/components/account/AccountSaveButton";
import type { TUpdateUserPasswordInput } from "@panteon/web/generated/graphql";
import { handleFormSubmitShortcut } from "@panteon/web/lib/form-submit-shortcut";
import { isPasswordStrongEnough } from "@panteon/web/lib/password-validation";
import { useHydrated } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";

import { PasswordField } from "./PasswordField";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

export interface IPasswordFormProps {
  onSubmit: (input: TUpdateUserPasswordInput) => Promise<void>;
  isPending: boolean;
  isDisabled: boolean;
  error?: string;
}

export function PasswordForm({
  onSubmit,
  isPending,
  isDisabled,
  error,
}: Readonly<IPasswordFormProps>) {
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

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(submit)}
      onKeyDown={handleFormSubmitShortcut}
    >
      <Stack gap="app.controlGap">
        <PasswordField
          label={t`Current password`}
          value={values.currentPassword ?? ""}
          registration={register("currentPassword", { required: t`Enter your current password.` })}
          error={errors.currentPassword?.message}
          autoComplete="current-password"
          isDisabled={isInactive}
        />
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="app.controlGap">
          <PasswordField
            label={t`New password`}
            error={errors.newPassword?.message}
            value={values.newPassword ?? ""}
            registration={register("newPassword", {
              required: t`Enter a new password.`,
              validate: (value) =>
                isPasswordStrongEnough(value) ||
                t`Use at least 8 characters with uppercase and lowercase letters, a number, and a symbol.`,
              deps: ["newPasswordConfirmation"],
            })}
            autoComplete="new-password"
            isDisabled={isInactive}
            minLength={8}
          >
            <PasswordStrengthMeter value={values.newPassword ?? ""} />
            <Field.HelperText>
              <Trans>
                Use at least 8 characters with uppercase and lowercase letters, a number, and a
                symbol.
              </Trans>
            </Field.HelperText>
          </PasswordField>
          <PasswordField
            label={t`Confirm new password`}
            error={errors.newPasswordConfirmation?.message}
            value={values.newPasswordConfirmation ?? ""}
            registration={register("newPasswordConfirmation", {
              required: t`Confirm your new password.`,
              validate: (value) => value === getValues("newPassword") || t`Passwords do not match.`,
            })}
            autoComplete="new-password"
            isDisabled={isInactive}
          />
        </SimpleGrid>
        {error && (
          <Alert.Root status="error" borderRadius="lg" role="alert">
            <Alert.Indicator />
            <Alert.Content>{error}</Alert.Content>
          </Alert.Root>
        )}
        <Flex justify="flex-end">
          <AccountSaveButton
            label={t`Update password`}
            isDisabled={isInactive || !isComplete}
            isPending={isBusy}
          />
        </Flex>
      </Stack>
    </form>
  );
}
