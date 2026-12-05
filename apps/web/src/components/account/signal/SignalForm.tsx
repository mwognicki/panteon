import {
  Box,
  Code,
  Field,
  Flex,
  IconButton,
  Input,
  InputGroup,
  Stack,
  Text,
} from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { AccountSaveButton } from "@panteon/web/components/account/AccountSaveButton";
import { FormAlert } from "@panteon/web/components/shared/FormAlert";
import type { TUpdateUserSignalAppIdentifierInput } from "@panteon/web/generated/graphql";
import { useSignalForm } from "@panteon/web/hooks/account/use-signal-form";
import { handleFormSubmitShortcut } from "@panteon/web/lib/form-submit-shortcut";
import { LuX } from "react-icons/lu";

export interface ISignalFormProps {
  signalAppIdentifier: string | null;
  onSubmit: (input: TUpdateUserSignalAppIdentifierInput) => Promise<string | null | undefined>;
  isPending: boolean;
  isDisabled: boolean;
  error?: string;
}

export function SignalForm(props: Readonly<ISignalFormProps>) {
  const { error } = props;
  const { t } = useLingui();
  const { register, value, isChanged, isBusy, isInactive, clearIdentifier, submit } =
    useSignalForm(props);

  return (
    <form method="post" onSubmit={submit} onKeyDown={handleFormSubmitShortcut}>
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
            <Field.HelperText as="div">
              <Stack gap="app.headingGap">
                <Text>
                  <Trans>
                    Use a phone number, Signal username, ACI UUID, or Signal contact link.
                  </Trans>
                </Text>
                <Box as="ul" ps="app.inlineGap" m="0">
                  <li>
                    <Trans>Phone number</Trans>: <Code color="inherit">+12025550123</Code>
                  </li>
                  <li>
                    <Trans>Signal username</Trans>: <Code color="inherit">alice.01</Code>
                  </li>
                  <li>
                    <Trans>ACI UUID</Trans>:{" "}
                    <Code color="inherit" whiteSpace="normal" overflowWrap="anywhere">
                      550e8400-e29b-41d4-a716-446655440000
                    </Code>
                  </li>
                  <li>
                    <Trans>Signal contact link</Trans>:{" "}
                    <Code color="inherit" whiteSpace="normal" overflowWrap="anywhere">
                      https://signal.me/#eu/AbCdEfGhIjKlMnOpQrStUvWxYz0123456789_-AbCdE
                    </Code>
                  </li>
                </Box>
              </Stack>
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
        {error && <FormAlert>{error}</FormAlert>}
      </Stack>
    </form>
  );
}
