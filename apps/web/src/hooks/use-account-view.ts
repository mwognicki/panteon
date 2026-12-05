import type {
  TUpdateUserEmailInput,
  TUpdateUserInput,
  TUpdateUserPasswordInput,
  TUpdateUserTimezoneInput,
} from "@panteon/web/generated/graphql";
import { useAccountMutations } from "@panteon/web/hooks/use-account-crud";
import { useBrowserEnvironment } from "@panteon/web/hooks/use-browser-environment";
import { useCurrentUser } from "@panteon/web/hooks/use-current-user";

export function useAccountView() {
  const user = useCurrentUser();
  const { timezone: browserTimezone } = useBrowserEnvironment();
  const {
    profile: updateProfile,
    email: updateEmail,
    password: updatePassword,
    timezone: updateTimezone,
    signal: updateSignal,
    saveSignal,
    signOut,
  } = useAccountMutations();

  async function saveProfile(input: TUpdateUserInput) {
    await updateProfile.mutateAsync({ input });
  }

  async function saveEmail(input: TUpdateUserEmailInput) {
    await updateEmail.mutateAsync({ input });
  }

  async function savePassword(input: TUpdateUserPasswordInput) {
    await updatePassword.mutateAsync({ input });
  }

  async function saveTimezone(input: TUpdateUserTimezoneInput) {
    await updateTimezone.mutateAsync({ input });
  }

  function finishSignOut() {
    signOut.mutate();
  }

  function retry() {
    void user.refetch();
  }

  return {
    user,
    browserTimezone,
    updateProfile,
    updateEmail,
    updatePassword,
    updateTimezone,
    updateSignal,
    saveSignal,
    signOut,
    saveProfile,
    saveEmail,
    savePassword,
    saveTimezone,
    finishSignOut,
    retry,
  };
}
