import { Alert, Button, Field, Input, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import type { TUpdateUserEmailInput } from "@panteon/web/generated/graphql";
import type { IEmailFormProps } from "@panteon/web/types/account";
import { useHydrated } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";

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
  const isBusy = isPending || isSubmitting;
  const isInactive = !isHydrated || isBusy || isDisabled || isSaved;

  async function submit(input: TUpdateUserEmailInput) {
    if (isInactive || input.email.trim() === email) return;
    try {
      await onSubmit({ email: input.email.trim() });
    } catch {
      // Mutation errors are supplied by the parent; keep the address for retry.
    }
  }

  return (
    <form method="post" onSubmit={handleSubmit(submit)}>
      <Stack gap="app.controlGap">
        <Text color="app.muted" fontSize="sm">
          <Trans>After changing your email address, sign in again with the new address.</Trans>
        </Text>
        <Field.Root required>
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
        {error && !isSaved && (
          <Alert.Root status="error" borderRadius="lg" role="alert">
            <Alert.Indicator />
            <Alert.Content>{error}</Alert.Content>
          </Alert.Root>
        )}
        {isSaved && (
          <Alert.Root status={signOutError ? "warning" : "success"} borderRadius="lg" role="status">
            <Alert.Indicator />
            <Alert.Content>
              <Trans>Your email address has been saved. Sign in again with the new address.</Trans>
              {signOutError && <Text mt="app.headingGap">{signOutError}</Text>}
            </Alert.Content>
          </Alert.Root>
        )}
        {isSaved ? (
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
        ) : (
          <Button
            type="submit"
            colorPalette="purple"
            alignSelf="start"
            disabled={isInactive || !isChanged}
            loading={isBusy}
            loadingText={t`Saving…`}
          >
            <Trans>Change email address</Trans>
          </Button>
        )}
      </Stack>
    </form>
  );
}
