import { Alert, Field, Flex, IconButton, Input, InputGroup, Stack } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { AccountSaveButton } from "@panteon/web/components/account/AccountSaveButton";
import type { TUpdateUserSignalAppIdentifierInput } from "@panteon/web/generated/graphql";
import { handleFormSubmitShortcut } from "@panteon/web/lib/form-submit-shortcut";
import type { ISignalFormValues } from "@panteon/web/types/account";
import { useHydrated } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";
import { LuX } from "react-icons/lu";

export interface ISignalFormProps {
  signalAppIdentifier: string | null;
  onSubmit: (input: TUpdateUserSignalAppIdentifierInput) => Promise<string | null | undefined>;
  isPending: boolean;
  isDisabled: boolean;
  error?: string;
}

export function SignalForm({
  signalAppIdentifier,
  onSubmit,
  isPending,
  isDisabled,
  error,
}: Readonly<ISignalFormProps>) {
  const { t } = useLingui();
  const isHydrated = useHydrated();
  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    setFocus,
    reset,
    formState: { isSubmitting, dirtyFields },
  } = useForm<ISignalFormValues>({
    values: { signalAppIdentifier: signalAppIdentifier ?? "" },
    resetOptions: { keepDirtyValues: true },
  });
  const value = useWatch({ control, name: "signalAppIdentifier" });
  const isChanged =
    Boolean(dirtyFields.signalAppIdentifier) && value !== (signalAppIdentifier ?? "");
  const isBusy = isPending || isSubmitting;
  const isInactive = !isHydrated || isBusy || isDisabled;

  function clearIdentifier() {
    if (isInactive) return;
    setValue("signalAppIdentifier", "", { shouldDirty: true });
    setFocus("signalAppIdentifier");
  }

  async function submit(values: ISignalFormValues) {
    if (isInactive || !isChanged) return;
    try {
      const saved = await onSubmit({ signalAppIdentifier: values.signalAppIdentifier || null });
      if (saved !== undefined) setValue("signalAppIdentifier", saved ?? "");
      reset(getValues(), { keepDirtyValues: false, keepDirty: false });
    } catch {
      // The parent displays mutation errors; retain the draft for correction or retry.
    }
  }

  return (
    <form method="post" onSubmit={handleSubmit(submit)} onKeyDown={handleFormSubmitShortcut}>
      <Stack gap="app.controlGap">
        <Stack gap="app.inlineGap">
          <Field.Root>
            <Field.Label>
              <Trans>Signal identifier</Trans>
            </Field.Label>
            <InputGroup
              endElement={
                value && (
                  <IconButton
                    type="button"
                    variant="ghost"
                    size="xs"
                    aria-label={t`Clear Signal identifier`}
                    disabled={isInactive}
                    onClick={clearIdentifier}
                  >
                    <LuX />
                  </IconButton>
                )
              }
            >
              <Input
                {...register("signalAppIdentifier")}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                disabled={isInactive}
                size="lg"
              />
            </InputGroup>
            <Field.HelperText>
              <Trans>Use a phone number, Signal username, ACI UUID, or Signal contact link.</Trans>
            </Field.HelperText>
          </Field.Root>
          <Flex justify="flex-end">
            <AccountSaveButton
              label={t`Save Signal identifier`}
              isDisabled={isInactive || !isChanged}
              isPending={isBusy}
            />
          </Flex>
        </Stack>
        {error && (
          <Alert.Root status="error" borderRadius="lg" role="alert">
            <Alert.Indicator />
            <Alert.Content>{error}</Alert.Content>
          </Alert.Root>
        )}
      </Stack>
    </form>
  );
}
