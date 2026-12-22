import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface SidebarState {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  closedGroups: string[];
  toggle: () => void;
  setCollapsed: (collapsed: boolean) => void;
  toggleMobile: () => void;
  setMobileOpen: (open: boolean) => void;
  toggleGroup: (groupId: string) => void;
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      isCollapsed: false,
      isMobileOpen: false,
      closedGroups: [],
      toggle: (): void => {
        set((state) => ({ isCollapsed: !state.isCollapsed }));
      },
      setCollapsed: (collapsed: boolean): void => {
        set({ isCollapsed: collapsed });
      },
      toggleMobile: (): void => {
        set((state) => ({ isMobileOpen: !state.isMobileOpen }));
      },
      setMobileOpen: (open: boolean): void => {
        set({ isMobileOpen: open });
      },
      toggleGroup: (groupId: string): void => {
        set((state) => {
          const exists = state.closedGroups.includes(groupId);
          return {
            closedGroups: exists
              ? state.closedGroups.filter((id) => id !== groupId)
              : [...state.closedGroups, groupId],
          };
        });
      },
    }),
    {
      name: "rapora-v2-sidebar-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        isCollapsed: state.isCollapsed,
        closedGroups: state.closedGroups,
      }),
    }
  )
);
