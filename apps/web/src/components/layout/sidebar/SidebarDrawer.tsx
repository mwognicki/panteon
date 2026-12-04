import { Box, Drawer, Portal } from "@chakra-ui/react";
import { useLingui } from "@lingui/react/macro";
import { Brand } from "@panteon/web/components/shared/Brand";
import type { ISidebarDrawerProps } from "@panteon/web/types/sidebar";
import { LuPanelLeftOpen, LuX } from "react-icons/lu";

import { SidebarControl } from "./SidebarControl";
import { SidebarNavigation } from "./SidebarNavigation";

export function SidebarDrawer({
  isOpen,
  onOpenChange,
  isSigningOut,
  onSignOut,
  user,
}: Readonly<ISidebarDrawerProps>) {
  const { t } = useLingui();

  function close() {
    onOpenChange(false);
  }

  function signOut() {
    close();
    onSignOut();
  }

  return (
    <Drawer.Root
      placement="start"
      open={isOpen}
      onOpenChange={(details) => onOpenChange(details.open)}
      aria-label={t`Main navigation`}
    >
      <Box hideFrom="md" px="app.pageGutter" pt="app.controlGap">
        <Drawer.Trigger asChild>
          <SidebarControl label={t`Open sidebar`}>
            <LuPanelLeftOpen />
          </SidebarControl>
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
                <SidebarControl size="sm" label={t`Close sidebar`}>
                  <LuX />
                </SidebarControl>
              </Drawer.CloseTrigger>
            </Drawer.Header>
            <Drawer.Body display="flex" px="app.inlineGap" pb="app.controlGap">
              <SidebarNavigation
                isSigningOut={isSigningOut}
                onNavigate={close}
                onSignOut={signOut}
                user={user}
              />
            </Drawer.Body>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
