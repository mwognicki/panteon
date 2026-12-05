import { Button, Text } from "@chakra-ui/react";
import { Link as RouterLink } from "@tanstack/react-router";
import type { ComponentProps, ReactNode } from "react";

import { SidebarItemIcon } from "./SidebarItemIcon";

interface ISidebarItemProps {
  icon: ReactNode;
  label: string;
  to: ComponentProps<typeof RouterLink>["to"];
  isCollapsed?: boolean;
  isSelected?: boolean;
  onNavigate?: () => void;
}

export function SidebarItem({
  icon,
  label,
  to,
  isCollapsed = false,
  isSelected = false,
  onNavigate,
}: Readonly<ISidebarItemProps>) {
  return (
    <Button
      asChild
      variant="ghost"
      layerStyle="sidebarControl"
      bg={isSelected ? "app.sidebar.selected" : "transparent"}
      color="app.sidebar.ink"
      _hover={{
        bg: isSelected ? "app.sidebar.selected" : "app.sidebar.hover",
        color: "app.sidebar.ink",
      }}
      aria-label={label}
      title={isCollapsed ? label : undefined}
    >
      <RouterLink to={to} onClick={onNavigate}>
        <SidebarItemIcon>{icon}</SidebarItemIcon>
        {!isCollapsed && <Text as="span">{label}</Text>}
      </RouterLink>
    </Button>
  );
}
