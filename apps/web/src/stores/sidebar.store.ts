import type { ISidebarState } from "@panteon/web/types/sidebar";
import { createStore } from "zustand/vanilla";

export function createSidebarStore() {
  return createStore<ISidebarState>()((set) => ({
    isCollapsed: false,
    isMobileOpen: false,
    toggleCollapsed: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
    setMobileOpen: (isMobileOpen) => set({ isMobileOpen }),
  }));
}
