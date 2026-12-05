import { Alert, Field, Flex, Input, SimpleGrid, Stack } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { AccountSaveButton } from "@panteon/web/components/account/AccountSaveButton";
import type { TMeQuery, TUpdateUserInput } from "@panteon/web/generated/graphql";
import { handleFormSubmitShortcut } from "@panteon/web/lib/form-submit-shortcut";
import type { IProfileFormValues } from "@panteon/web/types/account";
import { useHydrated } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";

export interface IProfileFormProps {
  profile: TMeQuery["me"];
  onSubmit: (input: TUpdateUserInput) => Promise<void>;
  isPending: boolean;
  isDisabled: boolean;
  error?: string;
}

export function ProfileForm({
  profile,
  onSubmit,
  isPending,
  isDisabled,
  error,
}: Readonly<IProfileFormProps>) {
  const { t } = useLingui();
  const isHydrated = useHydrated();
  const {
    control,
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { isSubmitting, dirtyFields },
  } = useForm<IProfileFormValues>({
    values: { firstname: profile.firstname ?? "", lastname: profile.lastname ?? "" },
    resetOptions: { keepDirtyValues: true },
    shouldUseNativeValidation: true,
  });
  // Subscribe to dirty fields so background refreshes preserve unfinished edits.
  const hasEdits = Object.keys(dirtyFields).length > 0;
  const values = useWatch({ control });
  const isChanged =
    hasEdits &&
    (values.firstname !== (profile.firstname ?? "") ||
      values.lastname !== (profile.lastname ?? ""));
  const isBusy = isPending || isSubmitting;
  const isInactive = !isHydrated || isBusy || isDisabled;

  async function submit(values: IProfileFormValues) {
    if (isInactive || !isChanged) return;
    const input: TUpdateUserInput = {};
    if (values.firstname !== (profile.firstname ?? "")) input.firstname = values.firstname || null;
    if (values.lastname !== (profile.lastname ?? "")) input.lastname = values.lastname || null;
    if (Object.keys(input).length === 0) return;
    try {
      await onSubmit(input);
      reset(getValues(), { keepDirtyValues: false, keepDirty: false });
    } catch {
      // The parent displays mutation errors; retain the values for correction or retry.
    }
  }

  return (
    <form method="post" onSubmit={handleSubmit(submit)} onKeyDown={handleFormSubmitShortcut}>
      <Stack gap="app.controlGap">
        <Stack gap="app.inlineGap">
          <SimpleGrid columns={{ base: 1, md: 2 }} gap="app.controlGap" flex="1" minW="0">
            <Field.Root>
              <Field.Label>
                <Trans>First name</Trans>
              </Field.Label>
              <Input
                {...register("firstname", {
                  minLength: {
                    value: 3,
                    message: t`Use at least 3 characters or leave this blank.`,
                  },
                  maxLength: { value: 128, message: t`Use no more than 128 characters.` },
                })}
                autoComplete="given-name"
                minLength={3}
                maxLength={128}
                disabled={isInactive}
                size="lg"
              />
            </Field.Root>
            <Field.Root>
              <Field.Label>
                <Trans>Last name</Trans>
              </Field.Label>
              <Input
                {...register("lastname", {
                  minLength: {
                    value: 3,
                    message: t`Use at least 3 characters or leave this blank.`,
                  },
                  maxLength: { value: 128, message: t`Use no more than 128 characters.` },
                })}
                autoComplete="family-name"
                minLength={3}
                maxLength={128}
                disabled={isInactive}
                size="lg"
              />
            </Field.Root>
          </SimpleGrid>
          <Flex justify="flex-end">
            <AccountSaveButton
              label={t`Save changes`}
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
