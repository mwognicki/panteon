import { Button, Stack } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import type { ISidebarNavigationProps } from "@panteon/web/types/layout";
import { Link as RouterLink } from "@tanstack/react-router";
import { LuLogOut, LuUserRound } from "react-icons/lu";

export function SidebarNavigation({
  isCollapsed = false,
  isSigningOut,
  onNavigate,
  onSignOut,
}: Readonly<ISidebarNavigationProps>) {
  const { t } = useLingui();
  const signOutLabel = isSigningOut ? t`Signing out…` : t`Sign out`;

  return (
    <Stack as="nav" aria-label={t`Main navigation`} flex="1" gap="app.headingGap">
      <Button
        asChild
        variant="ghost"
        justifyContent={isCollapsed ? "center" : "flex-start"}
        fontWeight="normal"
        bg="app.tint"
        color="app.accent"
        _hover={{ bg: "app.tint", color: "app.accentDeep" }}
        aria-label={t`Account`}
        title={isCollapsed ? t`Account` : undefined}
      >
        <RouterLink to="/account" onClick={onNavigate}>
          <LuUserRound />
          {!isCollapsed && <Trans>Account</Trans>}
        </RouterLink>
      </Button>
      <Button
        mt="auto"
        variant="ghost"
        justifyContent={isCollapsed ? "center" : "flex-start"}
        fontWeight="normal"
        color="app.muted"
        onClick={onSignOut}
        disabled={isSigningOut}
        loading={isSigningOut}
        loadingText={isCollapsed ? undefined : t`Signing out…`}
        aria-label={signOutLabel}
        title={isCollapsed ? signOutLabel : undefined}
      >
        <LuLogOut />
        {!isCollapsed && <Trans>Sign out</Trans>}
      </Button>
    </Stack>
  );
}
