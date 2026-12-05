import type { IEmailFormProps } from "@panteon/web/components/account/email/EmailForm";
import type { TUpdateUserEmailInput } from "@panteon/web/generated/graphql";
import { useHydrated } from "@tanstack/react-router";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

export function useEmailForm({
  email,
  onSubmit,
  isPending,
  isDisabled,
  isSaved,
}: Readonly<IEmailFormProps>) {
  const isHydrated = useHydrated();
  const [pendingEmail, setPendingEmail] = useState<string>();
  const [isConfirming, setConfirming] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    formState: { isSubmitting, dirtyFields },
  } = useForm<TUpdateUserEmailInput>({
    values: { email },
    resetOptions: { keepDirtyValues: true },
    shouldUseNativeValidation: true,
  });
  const value = useWatch({ control, name: "email" });
  const isChanged = Object.keys(dirtyFields).length > 0 && value.trim() !== email;
  const isBusy = isPending || isSubmitting || isConfirming;
  const isInactive = !isHydrated || isBusy || isDisabled || isSaved || pendingEmail !== undefined;

  function submit(input: TUpdateUserEmailInput) {
    if (isInactive || input.email.trim() === email) return;
    setPendingEmail(input.email.trim());
  }

  function cancelEmailChange() {
    if (!isPending && !isConfirming) setPendingEmail(undefined);
  }

  async function confirmEmailChange() {
    if (!pendingEmail || isPending || isConfirming || isSaved || isDisabled) return;
    const confirmedEmail = pendingEmail;
    setPendingEmail(undefined);
    setConfirming(true);
    try {
      await onSubmit({ email: confirmedEmail });
    } catch {
      // Mutation errors are supplied by the parent; keep the address for retry.
    } finally {
      setConfirming(false);
    }
  }

  return {
    register,
    isHydrated,
    isBusy,
    isInactive,
    isChanged,
    pendingEmail,
    isConfirming,
    cancelEmailChange,
    confirmEmailChange,
    submit: handleSubmit(submit),
  };
}
