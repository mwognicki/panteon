import { Button, Center, Stack, Text } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { SidebarUserMenu } from "@panteon/web/components/layout/SidebarUserMenu";
import type { ISidebarNavigationProps } from "@panteon/web/types/layout";
import { Link as RouterLink } from "@tanstack/react-router";
import { LuUserRound } from "react-icons/lu";

export function SidebarNavigation({
  isCollapsed = false,
  isSigningOut,
  onNavigate,
  onSignOut,
  user,
}: Readonly<ISidebarNavigationProps>) {
  const { t } = useLingui();

  return (
    <Stack as="nav" aria-label={t`Main navigation`} flex="1" gap="app.headingGap">
      <Button
        asChild
        variant="ghost"
        justifyContent="flex-start"
        h="app.sidebarIconSlot"
        px="0"
        gap="0"
        fontWeight="normal"
        bg="app.sidebar.selected"
        color="app.sidebar.ink"
        _hover={{ bg: "app.sidebar.selected", color: "app.sidebar.ink" }}
        aria-label={t`Account`}
        title={isCollapsed ? t`Account` : undefined}
      >
        <RouterLink to="/account" onClick={onNavigate}>
          <Center boxSize="app.sidebarIconSlot" flexShrink="0">
            <LuUserRound />
          </Center>
          {!isCollapsed && (
            <Text as="span" ml="app.inlineGap">
              <Trans>Account</Trans>
            </Text>
          )}
        </RouterLink>
      </Button>
      <SidebarUserMenu
        isCollapsed={isCollapsed}
        isSigningOut={isSigningOut}
        onSignOut={onSignOut}
        user={user}
      />
    </Stack>
  );
}
