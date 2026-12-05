import { Field, Flex, Input, SimpleGrid, Stack } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { AccountSaveButton } from "@panteon/web/components/account/AccountSaveButton";
import { FormAlert } from "@panteon/web/components/shared/FormAlert";
import type { TMeQuery, TUpdateUserInput } from "@panteon/web/generated/graphql";
import { useProfileForm } from "@panteon/web/hooks/account/use-profile-form";
import { handleFormSubmitShortcut } from "@panteon/web/lib/form-submit-shortcut";

export interface IProfileFormProps {
  profile: TMeQuery["me"];
  onSubmit: (input: TUpdateUserInput) => Promise<void>;
  isPending: boolean;
  isDisabled: boolean;
  error?: string;
}

export function ProfileForm(props: Readonly<IProfileFormProps>) {
  const { error } = props;
  const { t } = useLingui();
  const { register, isChanged, isBusy, isInactive, submit } = useProfileForm(props);

  return (
    <form method="post" onSubmit={submit} onKeyDown={handleFormSubmitShortcut}>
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
        {error && <FormAlert>{error}</FormAlert>}
      </Stack>
    </form>
  );
}
