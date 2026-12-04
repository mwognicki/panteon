export interface IAppSidebarProps {
  isSigningOut: boolean;
  onSignOut: () => void;
}

export interface ISidebarNavigationProps extends IAppSidebarProps {
  isCollapsed?: boolean;
  onNavigate?: () => void;
}
