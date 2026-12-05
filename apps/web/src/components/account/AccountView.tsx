import { Alert, Box, Button, Heading, Skeleton, Stack, Tabs } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { EmailForm } from "@panteon/web/components/account/email/EmailForm";
import { PasswordForm } from "@panteon/web/components/account/password/PasswordForm";
import { AccountHeading } from "@panteon/web/components/account/profile/AccountHeading";
import { ProfileForm } from "@panteon/web/components/account/profile/ProfileForm";
import { SignalForm } from "@panteon/web/components/account/signal/SignalForm";
import { TimezoneForm } from "@panteon/web/components/account/timezone/TimezoneForm";
import type {
  TUpdateUserEmailInput,
  TUpdateUserInput,
  TUpdateUserPasswordInput,
  TUpdateUserTimezoneInput,
} from "@panteon/web/generated/graphql";
import { useAccountMutations } from "@panteon/web/hooks/use-account";
import { useBrowserEnvironment } from "@panteon/web/hooks/use-browser-environment";
import { useCurrentUser } from "@panteon/web/hooks/use-current-user";
import { LuRefreshCw } from "react-icons/lu";
import { SiSignal } from "react-icons/si";

export function AccountView() {
  const { t } = useLingui();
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

  if (user.isPending) return <Skeleton height="64" borderRadius="2xl" />;
  const loadError = user.isError && (
    <Alert.Root status="error" borderRadius="xl">
      <Alert.Indicator />
      <Alert.Content>
        <Trans>We couldn’t load your account. Please try again.</Trans>
      </Alert.Content>
      <Button variant="outline" size="sm" onClick={retry}>
        <LuRefreshCw />
        <Trans>Retry</Trans>
      </Button>
    </Alert.Root>
  );
  if (!user.data) return loadError;

  const profile = user.data.me;

  return (
    <Stack gap="app.sectionGap">
      <AccountHeading
        profile={profile}
        onSignOut={finishSignOut}
        isSigningOut={signOut.isPending}
      />
      {loadError}
      {signOut.isError && !updateEmail.isSuccess && (
        <Alert.Root status="error" borderRadius="lg">
          <Alert.Indicator />
          <Alert.Content>
            <Trans>We couldn’t sign you out. Please try again.</Trans>
          </Alert.Content>
        </Alert.Root>
      )}
      <Tabs.Root defaultValue="general" lazyMount={false} unmountOnExit={false}>
        <Tabs.List
          aria-label={t`Account settings`}
          colorPalette="gray"
          position="sticky"
          top="0"
          zIndex="docked"
          bg="app.canvas"
          borderColor="app.border"
          overflowX="auto"
        >
          <Tabs.Trigger value="general">
            <Trans>General</Trans>
          </Tabs.Trigger>
          <Tabs.Trigger value="security">
            <Trans>Security</Trans>
          </Tabs.Trigger>
          <Tabs.Trigger value="messaging">
            <Trans>Messaging</Trans>
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="general" px="0" pt="app.cardGap" pb="0">
          <Stack gap="app.cardGap">
            <Box layerStyle="contentCard">
              <Heading as="h2" size="md" mb="app.contentGap" fontWeight="bold">
                <Trans>Basic information</Trans>
              </Heading>
              <ProfileForm
                profile={profile}
                onSubmit={saveProfile}
                isPending={updateProfile.isPending}
                isDisabled={
                  updateEmail.isPending ||
                  updateEmail.isSuccess ||
                  updatePassword.isPending ||
                  updateTimezone.isPending ||
                  updateSignal.isPending ||
                  signOut.isPending
                }
                error={
                  updateProfile.isError
                    ? t`We couldn’t save your profile. Please try again.`
                    : undefined
                }
              />
            </Box>
            <Box layerStyle="contentCard">
              <Heading as="h2" size="md" mb="app.contentGap" fontWeight="bold">
                <Trans>Email address</Trans>
              </Heading>
              <EmailForm
                email={profile.email}
                onSubmit={saveEmail}
                onSignOut={finishSignOut}
                isPending={updateEmail.isPending}
                isDisabled={
                  updateProfile.isPending ||
                  updatePassword.isPending ||
                  updateTimezone.isPending ||
                  updateSignal.isPending ||
                  signOut.isPending
                }
                isSaved={updateEmail.isSuccess}
                isSigningOut={signOut.isPending}
                error={
                  updateEmail.isError
                    ? t`We couldn’t change your email address. Please try again.`
                    : undefined
                }
                signOutError={
                  signOut.isError ? t`We couldn’t finish signing out. Please try again.` : undefined
                }
              />
            </Box>
            <Box layerStyle="contentCard">
              <Heading as="h2" size="md" mb="app.contentGap" fontWeight="bold">
                <Trans>Localization</Trans>
              </Heading>
              <TimezoneForm
                timezone={profile.timezone}
                browserTimezone={browserTimezone}
                onSubmit={saveTimezone}
                isPending={updateTimezone.isPending}
                isDisabled={
                  updateProfile.isPending ||
                  updateEmail.isPending ||
                  updateEmail.isSuccess ||
                  updatePassword.isPending ||
                  updateSignal.isPending ||
                  signOut.isPending
                }
                error={
                  updateTimezone.isError
                    ? t`We couldn’t save your time zone. Please try again.`
                    : undefined
                }
              />
            </Box>
          </Stack>
        </Tabs.Content>
        <Tabs.Content value="security" px="0" pt="app.cardGap" pb="0">
          <Box layerStyle="contentCard">
            <Heading as="h2" size="md" mb="app.contentGap" fontWeight="bold">
              <Trans>Password</Trans>
            </Heading>
            <PasswordForm
              onSubmit={savePassword}
              isPending={updatePassword.isPending}
              isDisabled={
                updateProfile.isPending ||
                updateEmail.isPending ||
                updateEmail.isSuccess ||
                updateTimezone.isPending ||
                updateSignal.isPending ||
                signOut.isPending
              }
              error={
                updatePassword.isError
                  ? t`We couldn’t update your password. Please try again.`
                  : undefined
              }
            />
          </Box>
        </Tabs.Content>
        <Tabs.Content value="messaging" px="0" pt="app.cardGap" pb="0">
          <Box layerStyle="contentCard">
            <Heading
              as="h2"
              size="md"
              mb="app.contentGap"
              fontWeight="bold"
              display="flex"
              alignItems="center"
              gap="app.helperGap"
            >
              <SiSignal aria-hidden="true" />
              <Trans>Signal</Trans>
            </Heading>
            <SignalForm
              signalAppIdentifier={profile.signalAppIdentifier}
              onSubmit={saveSignal}
              isPending={updateSignal.isPending}
              isDisabled={
                updateProfile.isPending ||
                updateEmail.isPending ||
                updateEmail.isSuccess ||
                updatePassword.isPending ||
                updateTimezone.isPending ||
                signOut.isPending
              }
              error={
                updateSignal.isError
                  ? updateSignal.error.errors.some(
                      (error) => error.extensions?.code === "VALIDATION_ERROR",
                    )
                    ? t`Enter a valid phone number, Signal username, ACI UUID, or Signal contact link.`
                    : t`We couldn’t save your Signal identifier. Please try again.`
                  : undefined
              }
            />
          </Box>
        </Tabs.Content>
      </Tabs.Root>
    </Stack>
  );
}
