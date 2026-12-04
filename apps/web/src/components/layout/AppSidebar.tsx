import { Box, Drawer, Flex, IconButton, Portal, Stack } from "@chakra-ui/react";
import { useLingui } from "@lingui/react/macro";
import { SidebarNavigation } from "@panteon/web/components/layout/SidebarNavigation";
import { Brand } from "@panteon/web/components/shared/Brand";
import type { IAppSidebarProps } from "@panteon/web/types/layout";
import { useState } from "react";
import { LuPanelLeftClose, LuPanelLeftOpen, LuX } from "react-icons/lu";

export function AppSidebar({ isSigningOut, onSignOut, user }: Readonly<IAppSidebarProps>) {
  const { t } = useLingui();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const toggleLabel = isCollapsed ? t`Expand sidebar` : t`Collapse sidebar`;

  function toggleSidebar() {
    setIsCollapsed((value) => !value);
  }

  function closeMobileSidebar() {
    setIsMobileOpen(false);
  }

  function signOutFromMobile() {
    closeMobileSidebar();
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
          <Flex
            align="center"
            justify={isCollapsed ? "center" : "space-between"}
            gap="app.headingGap"
          >
            {!isCollapsed && <Brand iconSlotSize="app.sidebarIconSlot" />}
            <IconButton
              variant="plain"
              borderWidth="0"
              color="app.sidebar.muted"
              _hover={{ color: "app.sidebar.ink" }}
              size="sm"
              boxSize="app.sidebarIconSlot"
              p={isCollapsed ? "0" : undefined}
              aria-label={toggleLabel}
              aria-expanded={!isCollapsed}
              title={toggleLabel}
              onClick={toggleSidebar}
            >
              {isCollapsed ? (
                <Brand compact iconSlotSize="app.sidebarIconSlot" />
              ) : (
                <LuPanelLeftClose />
              )}
            </IconButton>
          </Flex>
          <SidebarNavigation
            isCollapsed={isCollapsed}
            isSigningOut={isSigningOut}
            onSignOut={onSignOut}
            user={user}
          />
        </Stack>
      </Box>
      <Drawer.Root
        placement="start"
        open={isMobileOpen}
        onOpenChange={(details) => setIsMobileOpen(details.open)}
        aria-label={t`Main navigation`}
      >
        <Box hideFrom="md" px="app.pageGutter" pt="app.controlGap">
          <Drawer.Trigger asChild>
            <IconButton
              variant="plain"
              borderWidth="0"
              boxSize="app.sidebarIconSlot"
              colorPalette="gray"
              color="app.sidebar.muted"
              _hover={{ color: "app.sidebar.ink" }}
              aria-label={t`Open sidebar`}
              title={t`Open sidebar`}
            >
              <LuPanelLeftOpen />
            </IconButton>
          </Drawer.Trigger>
        </Box>
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content
              bg="app.surface"
              color="app.sidebar.ink"
              colorPalette="gray"
              w="app.sidebar"
              maxW="90vw"
            >
              <Drawer.Header justifyContent="space-between" px="app.inlineGap" py="app.controlGap">
                <Brand iconSlotSize="app.sidebarIconSlot" />
                <Drawer.CloseTrigger asChild position="static">
                  <IconButton
                    variant="plain"
                    borderWidth="0"
                    boxSize="app.sidebarIconSlot"
                    color="app.sidebar.muted"
                    _hover={{ color: "app.sidebar.ink" }}
                    size="sm"
                    aria-label={t`Close sidebar`}
                  >
                    <LuX />
                  </IconButton>
                </Drawer.CloseTrigger>
              </Drawer.Header>
              <Drawer.Body display="flex" px="app.inlineGap" pb="app.controlGap">
                <SidebarNavigation
                  isSigningOut={isSigningOut}
                  onNavigate={closeMobileSidebar}
                  onSignOut={signOutFromMobile}
                  user={user}
                />
              </Drawer.Body>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </>
  );
}
