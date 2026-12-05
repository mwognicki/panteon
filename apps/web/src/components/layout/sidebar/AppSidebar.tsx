import { Box, Button, Stack, useBreakpointValue } from "@chakra-ui/react";
import { useLingui } from "@lingui/react/macro";
import type { TMeQuery } from "@panteon/web/generated/graphql";
import { createSidebarStore } from "@panteon/web/stores/sidebar.store";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useStore } from "zustand";

import { SidebarHeader } from "./SidebarHeader";
import { SidebarNavigation } from "./SidebarNavigation";
import { SidebarSignOutDialog } from "./SidebarSignOutDialog";

export interface IAppSidebarProps {
  isSigningOut: boolean;
  onSignOut: () => void;
  user?: TMeQuery["me"];
}

export function AppSidebar({ isSigningOut, onSignOut, user }: Readonly<IAppSidebarProps>) {
  const { t } = useLingui();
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
  const isOverlayOpen = isNarrow && !isCollapsed;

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
        zIndex={{ base: isOverlayOpen ? "overlay" : "sticky", md: "auto" }}
      >
        {isOverlayOpen && (
          <Button
            type="button"
            variant="plain"
            position="fixed"
            inset="0"
            w="100vw"
            h="100dvh"
            p="0"
            borderRadius="0"
            bg="transparent"
            cursor="default"
            _hover={{ bg: "transparent" }}
            _active={{ bg: "transparent" }}
            zIndex="docked"
            tabIndex={-1}
            aria-label={t`Collapse sidebar overlay`}
            onClick={collapseMobile}
          />
        )}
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
