import type { ISidebarState } from "@panteon/web/types/sidebar";
import { createStore } from "zustand/vanilla";

export function createSidebarStore() {
  return createStore<ISidebarState>()((set) => ({
    closeSignOutConfirmation: () => set({ isSignOutConfirmationOpen: false }),
    collapseMobile: () => set({ isMobileCollapsed: true }),
    isCollapsed: false,
    isMobileCollapsed: true,
    isSignOutConfirmationOpen: false,
    requestSignOut: () => set({ isSignOutConfirmationOpen: true }),
    toggleCollapsed: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
    toggleMobileCollapsed: () => set((state) => ({ isMobileCollapsed: !state.isMobileCollapsed })),
  }));
}
