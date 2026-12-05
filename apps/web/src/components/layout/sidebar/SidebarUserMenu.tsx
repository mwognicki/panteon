import { Box, Button, Icon, Menu, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import type { IAppSidebarProps } from "@panteon/web/components/layout/sidebar/AppSidebar";
import { Link } from "@tanstack/react-router";
import { LuChevronsUpDown, LuLogOut, LuUserCog } from "react-icons/lu";

import { SidebarAvatar } from "./SidebarAvatar";
import { SidebarItemIcon } from "./SidebarItemIcon";

export interface ISidebarUserMenuProps extends IAppSidebarProps {
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarUserMenu({
  isCollapsed = false,
  isSigningOut,
  onSignOut,
  onNavigate,
  user,
}: Readonly<ISidebarUserMenuProps>) {
  const { t } = useLingui();
  const name = [user?.firstname, user?.lastname].filter(Boolean).join(" ");
  const identification = name || user?.email || t`Your account`;

  return (
    <Box mt="auto" minW="0" w="full">
      <Menu.Root
        positioning={{ placement: "top-start", strategy: "fixed", hideWhenDetached: true }}
      >
        <Menu.Trigger asChild>
          <Button
            variant="plain"
            layerStyle="sidebarControl"
            w={isCollapsed ? "app.sidebarIconSlot" : "full"}
            minW="app.sidebarIconSlot"
            h="app.sidebarIconSlot"
            color="app.sidebar.ink"
            _hover={{ bg: "app.sidebar.hover" }}
            _open={{ bg: "app.sidebar.selected" }}
            aria-label={t`Open user menu`}
            title={isCollapsed ? identification : undefined}
            disabled={isSigningOut}
          >
            <SidebarItemIcon>
              <SidebarAvatar name={name || user?.email} email={user?.email} />
            </SidebarItemIcon>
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
                <Icon
                  as={LuChevronsUpDown}
                  boxSize="3.5"
                  strokeWidth="1.5"
                  color="app.sidebar.control"
                  flexShrink="0"
                  mx="app.headingGap"
                />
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
              asChild
              value="account-settings"
              fontWeight="normal"
              _highlighted={{ bg: "app.sidebar.selected", color: "app.sidebar.ink" }}
            >
              <Link to="/account" onClick={onNavigate}>
                <LuUserCog />
                <Menu.ItemText>
                  <Trans>Account settings</Trans>
                </Menu.ItemText>
              </Link>
            </Menu.Item>
            <Menu.Separator borderColor="app.border" />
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
