import type {
  TUpdateUserEmailInput,
  TUpdateUserInput,
  TUpdateUserPasswordInput,
  TUpdateUserTimezoneInput,
} from "@panteon/web/generated/graphql";
import { useAccountMutations } from "@panteon/web/hooks/account/use-account-crud";
import { useAccountLocalization } from "@panteon/web/hooks/account/use-account-localization";
import { useBrowserEnvironment } from "@panteon/web/hooks/localization/use-browser-environment";
import { useCurrentUser } from "@panteon/web/hooks/authentication/use-current-user";

export function useAccountView() {
  const user = useCurrentUser();
  const localization = useAccountLocalization();
  const { timezone: browserTimezone, country: browserCountry } = useBrowserEnvironment();
  const updateTimezone = localization.timezone;
  const {
    profile: updateProfile,
    email: updateEmail,
    password: updatePassword,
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
    await localization.saveTimezone(input.timezone ?? null);
  }

  function finishSignOut() {
    signOut.mutate();
  }

  function retry() {
    void user.refetch();
  }

  return {
    user,
    localization,
    browserTimezone,
    browserCountry,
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
