import { Alert, Field, Flex, HStack, IconButton, Input, SimpleGrid, Stack } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import type { TUpdateUserInput } from "@panteon/web/generated/graphql";
import type { IProfileFormProps, IProfileFormValues } from "@panteon/web/types/account";
import { useHydrated } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";
import { LuCheck } from "react-icons/lu";

export function ProfileForm({
  profile,
  onSubmit,
  isPending,
  isDisabled,
  isSuccess,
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
      reset(getValues());
    } catch {
      // The parent displays mutation errors; retain the values for correction or retry.
    }
  }

  return (
    <form method="post" onSubmit={handleSubmit(submit)}>
      <Stack gap="app.controlGap">
        <HStack align="end" gap="app.inlineGap">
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
          <Flex h="app.formInput" align="center" flexShrink="0">
            <IconButton
              type="submit"
              variant="plain"
              size="xs"
              layerStyle="accountSave"
              aria-label={t`Save changes`}
              title={t`Save changes`}
              disabled={isInactive || !isChanged}
              loading={isBusy}
            >
              <LuCheck />
            </IconButton>
          </Flex>
        </HStack>
        {error && (
          <Alert.Root status="error" borderRadius="lg" role="alert">
            <Alert.Indicator />
            <Alert.Content>{error}</Alert.Content>
          </Alert.Root>
        )}
        {isSuccess && !hasEdits && (
          <Alert.Root status="success" borderRadius="lg" role="status">
            <Alert.Indicator />
            <Alert.Content>
              <Trans>Your profile has been saved.</Trans>
            </Alert.Content>
          </Alert.Root>
        )}
      </Stack>
    </form>
  );
}
