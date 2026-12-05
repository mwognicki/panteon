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
  Tooltip,
  chakra,
  useRecipe,
} from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import { FormAlert } from "@panteon/web/components/shared/FormAlert";
import type { ILocalizationOption } from "@panteon/web/types/localization.types";
import { useHydrated } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import {
  LuCheck,
  LuChevronDown,
  LuEraser,
  LuLocateFixed,
  LuLocateOff,
  LuSearch,
} from "react-icons/lu";

interface IPreferenceSelectProps {
  label: string;
  description: string;
  searchLabel?: string;
  emptyLabel: string;
  value: string;
  options: readonly ILocalizationOption[];
  onChange: (value: string) => Promise<void>;
  isPending: boolean;
  isDisabled: boolean;
  error?: string;
  clearLabel?: string;
  detectedValue?: string;
  detectLabel?: string;
  unavailableHint?: string;
  renderIcon?: (value: string) => ReactNode;
  showCodes?: boolean;
}

export function PreferenceSelect({
  label,
  description,
  searchLabel,
  emptyLabel,
  value,
  options,
  onChange,
  isPending,
  isDisabled,
  error,
  clearLabel,
  detectedValue,
  detectLabel,
  unavailableHint,
  renderIcon,
  showCodes,
}: Readonly<IPreferenceSelectProps>) {
  const isHydrated = useHydrated();
  const inputStyle = useRecipe({ key: "input" })({ size: "lg" });
  const inputId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isOpen, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const isInactive = !isHydrated || isPending || isDisabled || options.length === 0;
  const query = search.trim().toLowerCase();
  const filtered = options.filter((option) =>
    `${option.label} ${option.value} ${option.detail ?? ""}`.toLowerCase().includes(query),
  );
  const selected = options.find((option) => option.value === value);
  const hasClear = Boolean(clearLabel && value);
  const hasDetection = Boolean(detectLabel && detectedValue);

  useEffect(() => {
    if (!isOpen) return;
    const frame = requestAnimationFrame(() => {
      contentRef.current
        ?.querySelector<HTMLElement>('[aria-current="true"]')
        ?.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  async function select(selected: string) {
    if (isInactive) return;
    setOpen(false);
    try {
      await onChange(selected);
    } catch {
      // The parent displays mutation errors; its saved value remains authoritative.
    }
  }

  function openFromKeyboard(event: KeyboardEvent<HTMLButtonElement>) {
    if (
      isInactive ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey ||
      event.key !== "ArrowDown"
    )
      return;
    event.preventDefault();
    setSearch("");
    setOpen(true);
  }

  return (
    <Stack gap="app.inlineGap">
      <Popover.Root
        lazyMount
        unmountOnExit
        open={isOpen && !isInactive}
        onOpenChange={({ open }) => {
          setOpen(open && !isInactive);
          if (open) setSearch("");
        }}
        positioning={{ placement: "bottom-start", sameWidth: true }}
        initialFocusEl={() =>
          searchLabel
            ? searchRef.current
            : (contentRef.current?.querySelector<HTMLButtonElement>('[aria-current="true"]') ??
              contentRef.current?.querySelector<HTMLButtonElement>("button") ??
              null)
        }
      >
        <Field.Root invalid={Boolean(error)}>
          <Field.Label htmlFor={inputId}>{label}</Field.Label>
          <Box position="relative" w="full">
            <Popover.Trigger asChild>
              <chakra.button
                id={inputId}
                ref={triggerRef}
                type="button"
                css={inputStyle}
                onKeyDown={openFromKeyboard}
                disabled={isInactive}
                aria-invalid={Boolean(error)}
                display="flex"
                alignItems="center"
                gap="app.inlineGap"
                w="full"
                cursor="pointer"
                textAlign="start"
              >
                {selected && renderIcon?.(selected.value)}
                <Flex as="span" flex="1" minW="0" align="center" gap="app.headingGap">
                  <Text as="span" truncate>
                    {selected?.label ?? value}
                  </Text>
                  {selected?.detail && (
                    <Text as="span" color="app.muted" flexShrink="0">
                      {selected.detail}
                    </Text>
                  )}
                </Flex>
                {(hasClear || hasDetection) && (
                  <Box w={hasClear && hasDetection ? "16" : "8"} flexShrink="0" />
                )}
                <Box asChild color="app.muted" flexShrink="0">
                  <LuChevronDown
                    aria-hidden="true"
                    style={{ transform: isOpen ? "rotate(180deg)" : undefined }}
                  />
                </Box>
              </chakra.button>
            </Popover.Trigger>
            <Flex
              position="absolute"
              insetEnd="10"
              top="50%"
              transform="translateY(-50%)"
              align="center"
              gap="1"
            >
              {hasDetection && (
                <IconButton
                  type="button"
                  variant="ghost"
                  size="xs"
                  aria-label={detectLabel}
                  title={detectLabel}
                  color="app.muted"
                  disabled={isInactive}
                  onClick={() => {
                    if (detectedValue) void select(detectedValue);
                  }}
                >
                  <LuLocateFixed />
                </IconButton>
              )}
              {clearLabel && value && (
                <IconButton
                  type="button"
                  variant="ghost"
                  size="xs"
                  aria-label={clearLabel}
                  color="app.muted"
                  disabled={isInactive}
                  onClick={() => {
                    void select("");
                    triggerRef.current?.focus();
                  }}
                >
                  <LuEraser />
                </IconButton>
              )}
            </Flex>
          </Box>
          <Field.HelperText>{description}</Field.HelperText>
        </Field.Root>
        <Portal>
          <Popover.Positioner>
            <Popover.Content
              ref={contentRef}
              aria-label={label}
              w="var(--reference-width)"
              maxW="calc(100vw - 2rem)"
              borderRadius="xl"
              borderWidth="1px"
              borderColor="app.border"
              bg="app.surface"
            >
              <Popover.Body p="0" py={searchLabel ? "0" : "app.headingGap"}>
                <Stack gap="0">
                  {searchLabel && (
                    <Flex borderBottomWidth="1px" borderColor="app.border">
                      <Box
                        flex="1"
                        minW="0"
                        borderRightWidth={detectLabel ? "1px" : "0"}
                        borderColor="app.border"
                      >
                        <InputGroup
                          startElement={<LuSearch aria-hidden="true" />}
                          startElementProps={{ color: "app.muted" }}
                        >
                          <Input
                            ref={searchRef}
                            aria-label={searchLabel}
                            placeholder={searchLabel}
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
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
                      {detectLabel && (
                        <Tooltip.Root disabled={Boolean(detectedValue) || !unavailableHint}>
                          <Tooltip.Trigger asChild>
                            <Box
                              as="span"
                              display="inline-flex"
                              tabIndex={!detectedValue ? 0 : undefined}
                            >
                              <Button
                                type="button"
                                aria-label={detectLabel}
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
                                onClick={() => {
                                  if (detectedValue) void select(detectedValue);
                                }}
                                disabled={isInactive || !detectedValue}
                                pointerEvents={!detectedValue ? "none" : undefined}
                              >
                                {detectedValue ? <LuLocateFixed /> : <LuLocateOff />}
                                <Trans>Detect</Trans>
                              </Button>
                            </Box>
                          </Tooltip.Trigger>
                          <Portal>
                            <Tooltip.Positioner>
                              <Tooltip.Content
                                bg="app.sidebar.ink"
                                color="app.surface"
                                borderRadius="lg"
                              >
                                {unavailableHint}
                              </Tooltip.Content>
                            </Tooltip.Positioner>
                          </Portal>
                        </Tooltip.Root>
                      )}
                    </Flex>
                  )}
                  <Stack
                    as="ul"
                    aria-label={label}
                    gap="0"
                    m="0"
                    p="0"
                    maxH="64"
                    overflowY="auto"
                    overscrollBehavior="contain"
                    listStyleType="none"
                  >
                    {filtered.map((option) => (
                      <Box
                        as="li"
                        key={option.value}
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
                          fontWeight={value === option.value ? "bold" : "normal"}
                          aria-current={value === option.value ? "true" : undefined}
                          _hover={{ bg: "app.canvas" }}
                          _focusVisible={{ bg: "app.canvas" }}
                          disabled={isInactive}
                          onClick={() => {
                            void select(option.value);
                          }}
                        >
                          <Flex align="center" gap="app.inlineGap" minW="0">
                            {renderIcon?.(option.value)}
                            <Text truncate>{option.label}</Text>
                            {(showCodes || option.detail) && (
                              <Text as="span" textStyle="sm" color="app.muted" flexShrink="0">
                                {showCodes ? option.value : option.detail}
                              </Text>
                            )}
                          </Flex>
                          {value === option.value && <LuCheck aria-hidden="true" />}
                        </Button>
                      </Box>
                    ))}
                    {filtered.length === 0 && (
                      <Box as="li" p="app.inlineGap">
                        <Text textStyle="sm" color="app.muted" role="status">
                          {emptyLabel}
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
      {error && <FormAlert>{error}</FormAlert>}
    </Stack>
  );
}
