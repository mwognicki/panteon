import type { ISignalFormProps } from "@panteon/web/components/account/signal/SignalForm";
import type { ISignalFormValues } from "@panteon/web/types/account";
import { useHydrated } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";

export function useSignalForm({
  signalAppIdentifier,
  onSubmit,
  isPending,
  isDisabled,
}: Readonly<ISignalFormProps>) {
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

  return {
    register,
    value,
    isChanged,
    isBusy,
    isInactive,
    clearIdentifier,
    submit: handleSubmit(submit),
  };
}
