import {
  Box,
  Button,
  Field,
  Flex,
  IconButton,
  Input,
  InputGroup,
  Popover,
  Portal,
  Stack,
  Text,
} from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { AccountSaveButton } from "@panteon/web/components/account/AccountSaveButton";
import { FormAlert } from "@panteon/web/components/shared/FormAlert";
import type { TUpdateUserTimezoneInput } from "@panteon/web/generated/graphql";
import { useTimezoneForm } from "@panteon/web/hooks/use-timezone-form";
import { handleFormSubmitShortcut } from "@panteon/web/lib/form-submit-shortcut";
import { LuCheck, LuLocateFixed, LuSearch, LuX } from "react-icons/lu";

export interface ITimezoneFormProps {
  timezone: string | null;
  browserTimezone?: string;
  onSubmit: (input: TUpdateUserTimezoneInput) => Promise<void>;
  isPending: boolean;
  isDisabled: boolean;
  error?: string;
}

export function TimezoneForm(props: Readonly<ITimezoneFormProps>) {
  const { browserTimezone, error } = props;
  const { t } = useLingui();
  const {
    inputId,
    searchRef,
    isOpen,
    search,
    field,
    errors,
    value,
    filtered,
    isChanged,
    isBusy,
    isInactive,
    changeOpen,
    changeSearch,
    getInitialFocus,
    openFromKeyboard,
    selectTimezone,
    applyBrowserTimezone,
    clearTimezone,
    formatTimezone,
    submit,
  } = useTimezoneForm(props);

  return (
    <form method="post" onSubmit={submit} onKeyDown={handleFormSubmitShortcut}>
      <Stack gap="app.controlGap">
        <Stack gap="app.inlineGap">
          <Popover.Root
            open={isOpen}
            onOpenChange={changeOpen}
            positioning={{ placement: "bottom-start", sameWidth: true }}
            initialFocusEl={getInitialFocus}
          >
            <Field.Root invalid={Boolean(errors.timezone)}>
              <Field.Label htmlFor={inputId}>
                <Trans>Time zone</Trans>
              </Field.Label>
              <InputGroup
                endElement={
                  value && (
                    <IconButton
                      type="button"
                      variant="ghost"
                      size="xs"
                      aria-label={t`Clear time zone`}
                      disabled={isInactive}
                      onClick={clearTimezone}
                    >
                      <LuX />
                    </IconButton>
                  )
                }
              >
                <Popover.Trigger asChild>
                  <Input
                    id={inputId}
                    ref={field.ref}
                    type="text"
                    value={formatTimezone(value)}
                    onBlur={field.onBlur}
                    onKeyDown={openFromKeyboard}
                    readOnly
                    cursor="pointer"
                    autoComplete="off"
                    disabled={isInactive}
                    size="lg"
                  />
                </Popover.Trigger>
              </InputGroup>
              <Field.HelperText>
                <Trans>Choose a time zone or clear the field to remove it.</Trans>
              </Field.HelperText>
              <Field.ErrorText>{errors.timezone?.message}</Field.ErrorText>
            </Field.Root>
            <Portal>
              <Popover.Positioner>
                <Popover.Content
                  aria-label={t`Choose time zone`}
                  w="var(--reference-width)"
                  maxW="calc(100vw - 2rem)"
                  borderRadius="xl"
                  borderWidth="1px"
                  borderColor="app.border"
                  bg="app.surface"
                >
                  <Popover.Body p="0">
                    <Stack gap="0">
                      <Flex borderBottomWidth="1px" borderColor="app.border">
                        <Box flex="1" minW="0" borderRightWidth="1px" borderColor="app.border">
                          <InputGroup
                            startElement={<LuSearch aria-hidden="true" />}
                            startElementProps={{ color: "app.muted" }}
                          >
                            <Input
                              ref={searchRef}
                              aria-label={t`Search time zones`}
                              placeholder={t`Search time zones`}
                              value={search}
                              onChange={changeSearch}
                              disabled={isInactive}
                              autoComplete="off"
                              size="lg"
                              variant="flushed"
                              pe="app.inlineGap"
                              bg="transparent"
                              borderWidth="0"
                              borderRadius="0"
                              boxShadow="none"
                              _focusVisible={{ outline: "none", boxShadow: "none" }}
                            />
                          </InputGroup>
                        </Box>
                        <Button
                          type="button"
                          aria-label={t`Detect browser time zone`}
                          variant="plain"
                          size="sm"
                          h="app.formInput"
                          borderWidth="0"
                          borderRadius="0"
                          boxShadow="none"
                          bg="transparent"
                          px="app.inlineGap"
                          _focusVisible={{ outline: "none", textDecoration: "underline" }}
                          flexShrink="0"
                          onClick={applyBrowserTimezone}
                          disabled={isInactive || !browserTimezone}
                        >
                          <LuLocateFixed />
                          <Trans>Detect</Trans>
                        </Button>
                      </Flex>
                      {!browserTimezone && (
                        <Text
                          textStyle="sm"
                          color="app.muted"
                          role="status"
                          p="app.inlineGap"
                          borderBottomWidth="1px"
                          borderColor="app.border"
                        >
                          <Trans>Your browser’s time zone is unavailable.</Trans>
                        </Text>
                      )}
                      <Stack
                        as="ul"
                        aria-label={t`Available time zones`}
                        gap="0"
                        m="0"
                        p="0"
                        maxH="64"
                        overflowY="auto"
                        overscrollBehavior="contain"
                        listStyleType="none"
                      >
                        {filtered.map((zone) => (
                          <Box
                            as="li"
                            key={zone}
                            borderBottomWidth="1px"
                            borderColor="app.border/30"
                            _last={{ borderBottomWidth: "0" }}
                          >
                            <Button
                              type="button"
                              variant="plain"
                              size="sm"
                              w="full"
                              px="app.inlineGap"
                              borderWidth="0"
                              borderRadius="0"
                              bg="transparent"
                              justifyContent="space-between"
                              fontWeight={value === zone ? "bold" : "normal"}
                              aria-current={value === zone ? "true" : undefined}
                              disabled={isInactive}
                              onClick={() => selectTimezone(zone)}
                            >
                              <Text truncate>{formatTimezone(zone)}</Text>
                              {value === zone && <LuCheck aria-hidden="true" />}
                            </Button>
                          </Box>
                        ))}
                        {filtered.length === 0 && (
                          <Box as="li" p="app.inlineGap">
                            <Text textStyle="sm" color="app.muted" role="status">
                              <Trans>No time zones found.</Trans>
                            </Text>
                          </Box>
                        )}
                      </Stack>
                    </Stack>
                  </Popover.Body>
                </Popover.Content>
              </Popover.Positioner>
            </Portal>
          </Popover.Root>
          <Flex justify="flex-end">
            <AccountSaveButton
              label={t`Save time zone`}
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
