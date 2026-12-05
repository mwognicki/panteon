export interface ISidebarState {
  isCollapsed: boolean;
  isMobileCollapsed: boolean;
  isSignOutConfirmationOpen: boolean;
  toggleCollapsed: () => void;
  toggleMobileCollapsed: () => void;
  collapseMobile: () => void;
  requestSignOut: () => void;
  closeSignOutConfirmation: () => void;
}
