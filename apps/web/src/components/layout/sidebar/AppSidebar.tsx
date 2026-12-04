import { Box, Stack } from "@chakra-ui/react";
import { createSidebarStore } from "@panteon/web/stores/sidebar.store";
import type { IAppSidebarProps } from "@panteon/web/types/sidebar";
import { useState } from "react";
import { useStore } from "zustand";

import { SidebarDrawer } from "./SidebarDrawer";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarNavigation } from "./SidebarNavigation";
import { SidebarSignOutDialog } from "./SidebarSignOutDialog";

export function AppSidebar({ isSigningOut, onSignOut, user }: Readonly<IAppSidebarProps>) {
  const [sidebarStore] = useState(createSidebarStore);
  const {
    isCollapsed,
    isMobileOpen,
    isSignOutConfirmationOpen,
    toggleCollapsed,
    setMobileOpen,
    requestSignOut,
    closeSignOutConfirmation,
  } = useStore(sidebarStore);

  function confirmSignOut() {
    if (isSigningOut) return;
    closeSignOutConfirmation();
    onSignOut();
  }

  return (
    <>
      <Box
        as="aside"
        hideBelow="md"
        position="sticky"
        top="0"
        h="100dvh"
        w={isCollapsed ? "app.sidebarRail" : "app.sidebar"}
        flexShrink="0"
        overflowY="auto"
        bg="app.surface"
        color="app.sidebar.ink"
        colorPalette="gray"
        borderRightWidth="1px"
        borderColor="app.border"
      >
        <Stack h="full" minH="64" px="app.inlineGap" py="app.controlGap" gap="app.contentGap">
          <SidebarHeader isCollapsed={isCollapsed} onToggle={toggleCollapsed} />
          <SidebarNavigation
            isCollapsed={isCollapsed}
            isSigningOut={isSigningOut}
            onSignOut={requestSignOut}
            user={user}
          />
        </Stack>
      </Box>
      <SidebarDrawer
        isOpen={isMobileOpen}
        onOpenChange={setMobileOpen}
        isSigningOut={isSigningOut}
        onSignOut={requestSignOut}
        user={user}
      />
      <SidebarSignOutDialog
        isOpen={isSignOutConfirmationOpen}
        onCancel={closeSignOutConfirmation}
        onConfirm={confirmSignOut}
      />
    </>
  );
}
