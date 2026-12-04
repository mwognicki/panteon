import type { ISidebarState } from "@panteon/web/types/sidebar";
import { createStore } from "zustand/vanilla";

export function createSidebarStore() {
  return createStore<ISidebarState>()((set) => ({
    closeSignOutConfirmation: () => set({ isSignOutConfirmationOpen: false }),
    isCollapsed: false,
    isMobileOpen: false,
    isSignOutConfirmationOpen: false,
    requestSignOut: () => set({ isMobileOpen: false, isSignOutConfirmationOpen: true }),
    setMobileOpen: (isMobileOpen) => set({ isMobileOpen }),
    toggleCollapsed: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
  }));
}
