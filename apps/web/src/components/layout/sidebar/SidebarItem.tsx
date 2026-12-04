import { Button, Text } from "@chakra-ui/react";
import type { ISidebarItemProps } from "@panteon/web/types/sidebar";
import { Link as RouterLink } from "@tanstack/react-router";

import { SidebarItemIcon } from "./SidebarItemIcon";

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
        {!isCollapsed && (
          <Text as="span" ml="app.inlineGap">
            {label}
          </Text>
        )}
      </RouterLink>
    </Button>
  );
}
