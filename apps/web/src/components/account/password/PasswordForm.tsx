import { Field, Flex, SimpleGrid, Stack } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { AccountSaveButton } from "@panteon/web/components/account/AccountSaveButton";
import { FormAlert } from "@panteon/web/components/shared/FormAlert";
import type { TUpdateUserPasswordInput } from "@panteon/web/generated/graphql";
import { usePasswordForm } from "@panteon/web/hooks/account/use-password-form";
import { handleFormSubmitShortcut } from "@panteon/web/lib/form-submit-shortcut";

import { PasswordField } from "./PasswordField";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

export interface IPasswordFormProps {
  onSubmit: (input: TUpdateUserPasswordInput) => Promise<void>;
  isPending: boolean;
  isDisabled: boolean;
  error?: string;
}

export function PasswordForm(props: Readonly<IPasswordFormProps>) {
  const { error } = props;
  const { t } = useLingui();
  const {
    register,
    values,
    errors,
    isBusy,
    isInactive,
    isComplete,
    validateNewPassword,
    validatePasswordConfirmation,
    submit,
  } = usePasswordForm(props);

  return (
    <form method="post" noValidate onSubmit={submit} onKeyDown={handleFormSubmitShortcut}>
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
              validate: validateNewPassword,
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
              validate: validatePasswordConfirmation,
            })}
            autoComplete="new-password"
            isDisabled={isInactive}
          />
        </SimpleGrid>
        {error && <FormAlert>{error}</FormAlert>}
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
