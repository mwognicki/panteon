import type { IProfileFormProps } from "@panteon/web/components/account/profile/ProfileForm";
import type { TUpdateUserInput } from "@panteon/web/generated/graphql";
import type { IProfileFormValues } from "@panteon/web/types/account";
import { useHydrated } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";

export function useProfileForm({
  profile,
  onSubmit,
  isPending,
  isDisabled,
}: Readonly<IProfileFormProps>) {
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

  return { register, isChanged, isBusy, isInactive, submit: handleSubmit(submit) };
}
