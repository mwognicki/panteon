import { Center } from "@chakra-ui/react";
import type { ISidebarItemIconProps } from "@panteon/web/types/sidebar";

export function SidebarItemIcon({ children }: Readonly<ISidebarItemIconProps>) {
  return (
    <Center boxSize="app.sidebarIconSlot" flexShrink="0">
      {children}
    </Center>
  );
}
