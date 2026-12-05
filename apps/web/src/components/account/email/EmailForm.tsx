import { Alert, Button, Field, Flex, Input, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { AccountSaveButton } from "@panteon/web/components/account/AccountSaveButton";
import type { TUpdateUserEmailInput } from "@panteon/web/generated/graphql";
import { handleFormSubmitShortcut } from "@panteon/web/lib/form-submit-shortcut";
import { useHydrated } from "@tanstack/react-router";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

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

export function EmailForm({
  email,
  onSubmit,
  onSignOut,
  isPending,
  isDisabled,
  isSaved,
  isSigningOut,
  error,
  signOutError,
}: Readonly<IEmailFormProps>) {
  const { t } = useLingui();
  const isHydrated = useHydrated();
  const [pendingEmail, setPendingEmail] = useState<string>();
  const [isConfirming, setConfirming] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    formState: { isSubmitting, dirtyFields },
  } = useForm<TUpdateUserEmailInput>({
    values: { email },
    resetOptions: { keepDirtyValues: true },
    shouldUseNativeValidation: true,
  });
  const value = useWatch({ control, name: "email" });
  const isChanged = Object.keys(dirtyFields).length > 0 && value.trim() !== email;
  const isBusy = isPending || isSubmitting || isConfirming;
  const isInactive = !isHydrated || isBusy || isDisabled || isSaved || pendingEmail !== undefined;

  function submit(input: TUpdateUserEmailInput) {
    if (isInactive || input.email.trim() === email) return;
    setPendingEmail(input.email.trim());
  }

  function cancelEmailChange() {
    if (!isPending && !isConfirming) setPendingEmail(undefined);
  }

  async function confirmEmailChange() {
    if (!pendingEmail || isPending || isConfirming || isSaved || isDisabled) return;
    const confirmedEmail = pendingEmail;
    setPendingEmail(undefined);
    setConfirming(true);
    try {
      await onSubmit({ email: confirmedEmail });
    } catch {
      // Mutation errors are supplied by the parent; keep the address for retry.
    } finally {
      setConfirming(false);
    }
  }

  return (
    <>
      <form method="post" onSubmit={handleSubmit(submit)} onKeyDown={handleFormSubmitShortcut}>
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
          {error && !isSaved && (
            <Alert.Root status="error" borderRadius="lg" role="alert">
              <Alert.Indicator />
              <Alert.Content>{error}</Alert.Content>
            </Alert.Root>
          )}
          {isSaved && (
            <Alert.Root
              status={signOutError ? "warning" : "success"}
              borderRadius="lg"
              role="status"
            >
              <Alert.Indicator />
              <Alert.Content>
                <Trans>
                  Your email address has been saved. Sign in again with the new address.
                </Trans>
                {signOutError && <Text mt="app.headingGap">{signOutError}</Text>}
              </Alert.Content>
            </Alert.Root>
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
