import {
  Alert,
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
import type { PopoverOpenChangeDetails } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { AccountSaveButton } from "@panteon/web/components/account/AccountSaveButton";
import type { TUpdateUserTimezoneInput } from "@panteon/web/generated/graphql";
import { handleFormSubmitShortcut } from "@panteon/web/lib/form-submit-shortcut";
import type { ITimezoneFormValues } from "@panteon/web/types/account";
import { useHydrated } from "@tanstack/react-router";
import type { KeyboardEvent } from "react";
import { useId, useMemo, useRef, useState } from "react";
import { useController, useForm } from "react-hook-form";
import { LuCheck, LuLocateFixed, LuSearch, LuX } from "react-icons/lu";

export interface ITimezoneFormProps {
  timezone: string | null;
  browserTimezone?: string;
  onSubmit: (input: TUpdateUserTimezoneInput) => Promise<void>;
  isPending: boolean;
  isDisabled: boolean;
  error?: string;
}

export function TimezoneForm({
  timezone,
  browserTimezone,
  onSubmit,
  isPending,
  isDisabled,
  error,
}: Readonly<ITimezoneFormProps>) {
  const { t } = useLingui();
  const isHydrated = useHydrated();
  const inputId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const [isOpen, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const suggestions = useMemo(() => {
    if (!isHydrated) return [];
    const zones =
      typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
    return [
      ...new Set([
        "UTC",
        ...zones,
        ...(timezone ? [timezone] : []),
        ...(browserTimezone ? [browserTimezone] : []),
      ]),
    ].sort();
  }, [isHydrated, timezone, browserTimezone]);
  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    setFocus,
    reset,
    formState: { isSubmitting, dirtyFields, errors },
  } = useForm<ITimezoneFormValues>({
    values: { timezone: timezone ?? "" },
    resetOptions: { keepDirtyValues: true },
  });
  const { field } = useController({
    control,
    name: "timezone",
    rules: { validate: validateTimezone },
  });
  const value = field.value;
  const filtered = suggestions.filter((zone) =>
    formatTimezone(zone).toLowerCase().includes(formatTimezone(search).trim().toLowerCase()),
  );
  const isChanged = Boolean(dirtyFields.timezone) && value !== (timezone ?? "");
  const isBusy = isPending || isSubmitting;
  const isInactive = !isHydrated || isBusy || isDisabled;

  function validateTimezone(value: string) {
    if (!value) return true;
    try {
      new Intl.DateTimeFormat(undefined, { timeZone: value });
      return true;
    } catch {
      return t`Choose a valid time zone or clear this field.`;
    }
  }

  function changeOpen(details: PopoverOpenChangeDetails) {
    setOpen(details.open && !isInactive);
    if (details.open) setSearch("");
  }

  function openFromKeyboard(event: KeyboardEvent<HTMLInputElement>) {
    if (isInactive || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.key !== "Enter" && event.key !== " " && event.key !== "ArrowDown") return;
    event.preventDefault();
    setSearch("");
    setOpen(true);
  }

  function selectTimezone(zone: string) {
    if (isInactive) return;
    setValue("timezone", zone, { shouldDirty: true, shouldValidate: true });
    setOpen(false);
  }

  function applyBrowserTimezone() {
    if (isInactive || !browserTimezone) return;
    selectTimezone(browserTimezone);
  }

  function clearTimezone() {
    if (isInactive) return;
    setValue("timezone", "", { shouldDirty: true, shouldValidate: true });
    setFocus("timezone");
  }

  async function submit(values: ITimezoneFormValues) {
    if (isInactive || !isChanged) return;
    try {
      await onSubmit({ timezone: values.timezone || null });
      reset(getValues(), { keepDirtyValues: false, keepDirty: false });
    } catch {
      // The parent displays mutation errors; retain the draft for correction or retry.
    }
  }

  return (
    <form method="post" onSubmit={handleSubmit(submit)} onKeyDown={handleFormSubmitShortcut}>
      <Stack gap="app.controlGap">
        <Stack gap="app.inlineGap">
          <Popover.Root
            open={isOpen}
            onOpenChange={changeOpen}
            positioning={{ placement: "bottom-start", sameWidth: true }}
            initialFocusEl={() => searchRef.current}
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
                              onChange={(event) => setSearch(event.target.value)}
                              disabled={isInactive}
                              autoComplete="off"
                              size="lg"
                              variant="flushed"
                              ps="app.formInput"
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

function formatTimezone(value: string) {
  return value.replaceAll("_", " ");
}
