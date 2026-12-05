import { Button, Field, Flex, Input, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { AccountSaveButton } from "@panteon/web/components/account/AccountSaveButton";
import { FormAlert } from "@panteon/web/components/shared/FormAlert";
import type { TUpdateUserEmailInput } from "@panteon/web/generated/graphql";
import { useEmailForm } from "@panteon/web/hooks/account/use-email-form";
import { handleFormSubmitShortcut } from "@panteon/web/lib/form-submit-shortcut";

import { EmailChangeDialog } from "./EmailChangeDialog";

export interface IEmailFormProps {
  email: string;
  onSubmit: (input: TUpdateUserEmailInput) => Promise<void>;
  onSignOut: () => void;
  isPending: boolean;
  isDisabled: boolean;
  isSaved: boolean;
  isSigningOut: boolean;
  error?: string;
  signOutError?: string;
}

export function EmailForm(props: Readonly<IEmailFormProps>) {
  const { onSignOut, isPending, isSaved, isSigningOut, error, signOutError } = props;
  const { t } = useLingui();
  const {
    register,
    isHydrated,
    isBusy,
    isInactive,
    isChanged,
    pendingEmail,
    isConfirming,
    cancelEmailChange,
    confirmEmailChange,
    submit,
  } = useEmailForm(props);

  return (
    <>
      <form method="post" onSubmit={submit} onKeyDown={handleFormSubmitShortcut}>
        <Stack gap="app.controlGap">
          <Text color="app.muted" fontSize="sm">
            <Trans>After changing your email address, sign in again with the new address.</Trans>
          </Text>
          <Stack gap="app.inlineGap">
            <Field.Root required flex="1" minW="0">
              <Field.Label>
                <Trans>Email address</Trans>
              </Field.Label>
              <Input
                {...register("email", { required: t`Enter your email address.` })}
                type="email"
                autoComplete="email"
                required
                disabled={isInactive}
                size="lg"
              />
            </Field.Root>
            {!isSaved && (
              <Flex justify="flex-end">
                <AccountSaveButton
                  label={t`Change email address`}
                  isDisabled={isInactive || !isChanged}
                  isPending={isBusy}
                />
              </Flex>
            )}
          </Stack>
          {error && !isSaved && <FormAlert>{error}</FormAlert>}
          {isSaved && (
            <FormAlert status={signOutError ? "warning" : "success"} role="status">
              <Trans>Your email address has been saved. Sign in again with the new address.</Trans>
              {signOutError && <Text mt="app.headingGap">{signOutError}</Text>}
            </FormAlert>
          )}
          {isSaved && (
            <Button
              type="button"
              variant="outline"
              alignSelf="start"
              onClick={onSignOut}
              disabled={!isHydrated || isSigningOut}
              loading={isSigningOut}
              loadingText={t`Signing out…`}
            >
              <Trans>Finish signing out</Trans>
            </Button>
          )}
        </Stack>
      </form>
      <EmailChangeDialog
        email={pendingEmail}
        isPending={isPending || isConfirming}
        onCancel={cancelEmailChange}
        onConfirm={confirmEmailChange}
      />
    </>
  );
}
