import { Box, Stack, useBreakpointValue } from "@chakra-ui/react";
import { createSidebarStore } from "@panteon/web/stores/sidebar.store";
import type { IAppSidebarProps } from "@panteon/web/types/sidebar";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useStore } from "zustand";

import { SidebarHeader } from "./SidebarHeader";
import { SidebarNavigation } from "./SidebarNavigation";
import { SidebarSignOutDialog } from "./SidebarSignOutDialog";

export function AppSidebar({ isSigningOut, onSignOut, user }: Readonly<IAppSidebarProps>) {
  const [sidebarStore] = useState(createSidebarStore);
  const isNarrow = useBreakpointValue({ base: true, md: false }) ?? true;
  const router = useRouter();
  const {
    isCollapsed: isDesktopCollapsed,
    isMobileCollapsed,
    isSignOutConfirmationOpen,
    toggleCollapsed,
    toggleMobileCollapsed,
    collapseMobile,
    requestSignOut,
    closeSignOutConfirmation,
  } = useStore(sidebarStore);
  const isCollapsed = isNarrow ? isMobileCollapsed : isDesktopCollapsed;

  useEffect(() => router.subscribe("onResolved", collapseMobile), [router, collapseMobile]);

  function toggle() {
    if (isNarrow) toggleMobileCollapsed();
    else toggleCollapsed();
  }

  function confirmSignOut() {
    if (isSigningOut) return;
    closeSignOutConfirmation();
    onSignOut();
  }

  return (
    <>
      <Box
        as="aside"
        position="sticky"
        top="0"
        h="100dvh"
        w={{ base: "app.sidebarRail", md: isDesktopCollapsed ? "app.sidebarRail" : "app.sidebar" }}
        flexShrink="0"
        alignSelf="flex-start"
      >
        <Box
          position={{ base: "absolute", md: "static" }}
          top="0"
          left="0"
          h="full"
          w={isCollapsed ? "app.sidebarRail" : "app.sidebar"}
          zIndex={{ base: "sticky", md: "auto" }}
          shadow={isNarrow && !isCollapsed ? "surface" : "none"}
          overflowY="auto"
          bg="app.surface"
          color="app.sidebar.ink"
          colorPalette="gray"
          borderRightWidth="1px"
          borderColor="app.border"
        >
          <Stack h="full" minH="64" px="app.inlineGap" py="app.controlGap" gap="app.contentGap">
            <SidebarHeader isCollapsed={isCollapsed} onToggle={toggle} />
            <SidebarNavigation
              isCollapsed={isCollapsed}
              isSigningOut={isSigningOut}
              onNavigate={collapseMobile}
              onSignOut={requestSignOut}
              user={user}
            />
          </Stack>
        </Box>
      </Box>
      <SidebarSignOutDialog
        isOpen={isSignOutConfirmationOpen}
        onCancel={closeSignOutConfirmation}
        onConfirm={confirmSignOut}
      />
    </>
  );
}
