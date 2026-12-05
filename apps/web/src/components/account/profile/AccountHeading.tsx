import { Avatar, Button, Heading, HStack, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { SidebarSignOutDialog } from "@panteon/web/components/layout/sidebar/SidebarSignOutDialog";
import type { TMeQuery } from "@panteon/web/generated/graphql";
import { useAccountHeading } from "@panteon/web/hooks/account/use-account-heading";
import { useGravatar } from "@panteon/web/hooks/shared/use-gravatar";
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
  const { isConfirmationOpen, requestSignOut, cancelSignOut, confirmSignOut } = useAccountHeading(
    onSignOut,
    isSigningOut,
  );
  const name = [profile.firstname, profile.lastname].filter(Boolean).join(" ");
  const image = useGravatar(profile.email);

  return (
    <>
      <HStack gap="app.itemGap">
        <Avatar.Root colorPalette="brand" size={name ? "2xl" : "xl"}>
          <Avatar.Fallback name={name || profile.email} />
          <Avatar.Image src={image} alt={name || profile.email} referrerPolicy="no-referrer" />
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
