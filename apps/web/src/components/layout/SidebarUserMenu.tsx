import { Avatar, Box, Button, Center, Icon, Menu, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import type { ISidebarUserMenuProps } from "@panteon/web/types/layout";
import { LuChevronsUpDown, LuLogOut } from "react-icons/lu";

export function SidebarUserMenu({
  isCollapsed = false,
  isSigningOut,
  onSignOut,
  user,
}: Readonly<ISidebarUserMenuProps>) {
  const { t } = useLingui();
  const name = [user?.firstname, user?.lastname].filter(Boolean).join(" ");
  const identification = name || user?.email || t`Your account`;

  return (
    <Box mt="auto" minW="0">
      <Menu.Root
        positioning={{ placement: "top-start", strategy: "fixed", hideWhenDetached: true }}
      >
        <Menu.Trigger asChild>
          <Button
            variant="plain"
            w="full"
            h="app.sidebarIconSlot"
            p="0"
            justifyContent="flex-start"
            gap="0"
            fontWeight="normal"
            color="app.sidebar.ink"
            _hover={{ bg: "app.sidebar.hover" }}
            _open={{ bg: "app.sidebar.selected" }}
            aria-label={t`Open user menu`}
            title={isCollapsed ? identification : undefined}
            disabled={isSigningOut}
          >
            <Center boxSize="app.sidebarIconSlot" flexShrink="0">
              <Avatar.Root colorPalette="purple" size="sm">
                <Avatar.Fallback name={name || user?.email} />
              </Avatar.Root>
            </Center>
            {!isCollapsed && (
              <>
                <Stack gap="0" align="start" minW="0" flex="1" ml="app.inlineGap">
                  <Text truncate maxW="full" fontSize="sm">
                    {identification}
                  </Text>
                  {name && user?.email && (
                    <Text truncate maxW="full" fontSize="xs" color="app.sidebar.muted">
                      {user.email}
                    </Text>
                  )}
                </Stack>
                <Icon as={LuChevronsUpDown} boxSize="4" flexShrink="0" mx="app.headingGap" />
              </>
            )}
          </Button>
        </Menu.Trigger>
        <Menu.Positioner>
          <Menu.Content
            bg="app.surface"
            color="app.sidebar.ink"
            borderColor="app.border"
            borderRadius="xl"
            minW="48"
          >
            <Menu.Item
              value="sign-out"
              onSelect={onSignOut}
              disabled={isSigningOut}
              fontWeight="normal"
              _highlighted={{ bg: "app.sidebar.selected", color: "app.sidebar.ink" }}
            >
              <LuLogOut />
              <Menu.ItemText>
                {isSigningOut ? <Trans>Signing out…</Trans> : <Trans>Sign out</Trans>}
              </Menu.ItemText>
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>
    </Box>
  );
}
