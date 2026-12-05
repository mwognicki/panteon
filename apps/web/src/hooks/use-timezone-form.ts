import type { PopoverOpenChangeDetails } from "@chakra-ui/react";
import { useLingui } from "@lingui/react/macro";
import type { ITimezoneFormProps } from "@panteon/web/components/account/timezone/TimezoneForm";
import type { ITimezoneFormValues } from "@panteon/web/types/account";
import { useHydrated } from "@tanstack/react-router";
import { useId, useMemo, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { useController, useForm } from "react-hook-form";

export function useTimezoneForm({
  timezone,
  browserTimezone,
  onSubmit,
  isPending,
  isDisabled,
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

  function changeSearch(event: ChangeEvent<HTMLInputElement>) {
    setSearch(event.target.value);
  }

  function getInitialFocus() {
    return searchRef.current;
  }

  return {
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
    submit: handleSubmit(submit),
  };
}

function formatTimezone(value: string) {
  return value.replaceAll("_", " ");
}
