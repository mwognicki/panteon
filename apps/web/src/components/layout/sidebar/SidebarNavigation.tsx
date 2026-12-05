import { Stack } from "@chakra-ui/react";
import { useLingui } from "@lingui/react/macro";
import type { ISidebarUserMenuProps } from "@panteon/web/components/layout/sidebar/SidebarUserMenu";
import { LuUserRound } from "react-icons/lu";

import { SidebarItem } from "./SidebarItem";
import { SidebarUserMenu } from "./SidebarUserMenu";

export interface ISidebarNavigationProps extends ISidebarUserMenuProps {
  onNavigate?: () => void;
}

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
      <SidebarItem
        to="/account"
        label={t`Account`}
        icon={<LuUserRound />}
        isCollapsed={isCollapsed}
        isSelected
        onNavigate={onNavigate}
      />
      <SidebarUserMenu
        isCollapsed={isCollapsed}
        isSigningOut={isSigningOut}
        onSignOut={onSignOut}
        onNavigate={onNavigate}
        user={user}
      />
    </Stack>
  );
}
