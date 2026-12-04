import { Alert, Box, Button, Heading, Skeleton, Stack } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { AccountHeading } from "@panteon/web/components/account/AccountHeading";
import { EmailForm } from "@panteon/web/components/account/EmailForm";
import { ProfileForm } from "@panteon/web/components/account/ProfileForm";
import type { TUpdateUserEmailInput, TUpdateUserInput } from "@panteon/web/generated/graphql";
import { useAccountMutations } from "@panteon/web/hooks/use-account";
import { useCurrentUser } from "@panteon/web/hooks/use-current-user";
import { LuRefreshCw } from "react-icons/lu";

export function AccountView() {
  const { t } = useLingui();
  const user = useCurrentUser();
  const { profile: updateProfile, email: updateEmail, signOut } = useAccountMutations();

  async function saveProfile(input: TUpdateUserInput) {
    await updateProfile.mutateAsync({ input });
  }

  async function saveEmail(input: TUpdateUserEmailInput) {
    await updateEmail.mutateAsync({ input });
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
      <Box
        bg="app.surface"
        borderWidth="1px"
        borderColor="app.border"
        borderRadius="2xl"
        p={{ base: "app.cardInsetCompact", md: "app.sectionGap" }}
      >
        <Heading as="h2" size="md" mb="app.contentGap">
          <Trans>Basic information</Trans>
        </Heading>
        <ProfileForm
          profile={profile}
          onSubmit={saveProfile}
          isPending={updateProfile.isPending}
          isDisabled={updateEmail.isPending || updateEmail.isSuccess || signOut.isPending}
          isSuccess={updateProfile.isSuccess}
          error={
            updateProfile.isError ? t`We couldn’t save your profile. Please try again.` : undefined
          }
        />
      </Box>
      <Box
        bg="app.surface"
        borderWidth="1px"
        borderColor="app.border"
        borderRadius="2xl"
        p={{ base: "app.cardInsetCompact", md: "app.sectionGap" }}
      >
        <Heading as="h2" size="md" mb="app.contentGap">
          <Trans>Email address</Trans>
        </Heading>
        <EmailForm
          email={profile.email}
          onSubmit={saveEmail}
          onSignOut={finishSignOut}
          isPending={updateEmail.isPending}
          isDisabled={updateProfile.isPending || signOut.isPending}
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
    </Stack>
  );
}
