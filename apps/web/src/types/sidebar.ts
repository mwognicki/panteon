import type { IconButtonProps } from "@chakra-ui/react";
import type { TMeQuery } from "@panteon/web/generated/graphql";
import type { Link as RouterLink } from "@tanstack/react-router";
import type { ComponentProps, ReactNode } from "react";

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

export interface ISidebarControlProps extends IconButtonProps {
  label: string;
}

export interface ISidebarHeaderProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export interface ISidebarDrawerProps extends IAppSidebarProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export interface ISidebarItemProps {
  icon: ReactNode;
  label: string;
  to: ComponentProps<typeof RouterLink>["to"];
  isCollapsed?: boolean;
  isSelected?: boolean;
  onNavigate?: () => void;
}

export interface ISidebarItemIconProps {
  children: ReactNode;
}

export interface ISidebarAvatarProps {
  name?: string;
}

export interface ISidebarSignOutDialogProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export interface ISidebarState {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  isSignOutConfirmationOpen: boolean;
  toggleCollapsed: () => void;
  setMobileOpen: (isMobileOpen: boolean) => void;
  requestSignOut: () => void;
  closeSignOutConfirmation: () => void;
}
