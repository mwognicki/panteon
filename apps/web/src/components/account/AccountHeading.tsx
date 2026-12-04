import { Avatar, Heading, HStack, Stack, Text } from "@chakra-ui/react";
import { Trans } from "@lingui/react/macro";
import type { IAccountHeadingProps } from "@panteon/web/types/account";

export function AccountHeading({ profile }: Readonly<IAccountHeadingProps>) {
  const name = [profile.firstname, profile.lastname].filter(Boolean).join(" ");

  return (
    <HStack gap="app.itemGap">
      <Avatar.Root colorPalette="purple" size="lg">
        <Avatar.Fallback name={name || profile.email} />
      </Avatar.Root>
      <Stack gap="app.compactGap" minW="0">
        <Heading as="h1" size="2xl" letterSpacing="tight">
          {name || <Trans>Your profile</Trans>}
        </Heading>
        <Text color="app.muted" fontSize="sm" overflowWrap="anywhere">
          {profile.email}
        </Text>
      </Stack>
    </HStack>
  );
}
