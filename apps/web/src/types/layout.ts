import type { TMeQuery } from "@panteon/web/generated/graphql";

export interface IAppSidebarProps {
  isSigningOut: boolean;
  onSignOut: () => void;
  user?: TMeQuery["me"];
}

export interface ISidebarUserMenuProps extends IAppSidebarProps {
  isCollapsed?: boolean;
}

export interface ISidebarNavigationProps extends ISidebarUserMenuProps {
  onNavigate?: () => void;
}
