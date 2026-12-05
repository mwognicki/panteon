import { Center } from "@chakra-ui/react";
import type { ReactNode } from "react";

interface ISidebarItemIconProps {
  children: ReactNode;
}

export function SidebarItemIcon({ children }: Readonly<ISidebarItemIconProps>) {
  return (
    <Center boxSize="app.sidebarIconSlot" flexShrink="0">
      {children}
    </Center>
  );
}
