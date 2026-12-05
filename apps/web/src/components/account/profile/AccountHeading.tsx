import { Avatar, Button, Heading, HStack, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { SidebarSignOutDialog } from "@panteon/web/components/layout/sidebar/SidebarSignOutDialog";
import type { TMeQuery } from "@panteon/web/generated/graphql";
import { useState } from "react";
import { LuLogOut } from "react-icons/lu";

interface IAccountHeadingProps {
  profile: TMeQuery["me"];
  onSignOut: () => void;
  isSigningOut: boolean;
}

export function AccountHeading({
  profile,
  onSignOut,
  isSigningOut,
}: Readonly<IAccountHeadingProps>) {
  const { t } = useLingui();
  const [isConfirmationOpen, setConfirmationOpen] = useState(false);
  const name = [profile.firstname, profile.lastname].filter(Boolean).join(" ");

  function requestSignOut() {
    setConfirmationOpen(true);
  }

  function cancelSignOut() {
    setConfirmationOpen(false);
  }

  function confirmSignOut() {
    if (isSigningOut) return;
    setConfirmationOpen(false);
    onSignOut();
  }

  return (
    <>
      <HStack gap="app.itemGap">
        <Avatar.Root colorPalette="purple" size="lg">
          <Avatar.Fallback name={name || profile.email} />
        </Avatar.Root>
        <Stack gap="app.compactGap" minW="0" flex="1">
          <Heading as="h1" size="2xl" letterSpacing="tight" overflowWrap="anywhere">
            {name || profile.email}
          </Heading>
          {name && (
            <Text color="app.muted" fontSize="sm" overflowWrap="anywhere">
              {profile.email}
            </Text>
          )}
        </Stack>
        <Button
          type="button"
          variant="outline"
          size="sm"
          borderRadius="lg"
          flexShrink="0"
          onClick={requestSignOut}
          disabled={isSigningOut}
          loading={isSigningOut}
          loadingText={t`Signing out…`}
        >
          <LuLogOut />
          <Trans>Sign out</Trans>
        </Button>
      </HStack>
      <SidebarSignOutDialog
        isOpen={isConfirmationOpen}
        onCancel={cancelSignOut}
        onConfirm={confirmSignOut}
      />
    </>
  );
}
