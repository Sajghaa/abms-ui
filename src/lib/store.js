"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      hasHydrated: false,
      sidebarCollapsed: false,

      setHasHydrated: (value) => set({ hasHydrated: value }),

      login: ({ email, role }) => {
        const isOwner = role === "OWNER"
        set({
          isAuthenticated: true,
          user: {
            id: isOwner ? "owner-1" : "employee-1",
            name: isOwner ? "Jean Bosco" : "Alice Uwase",
            email: email || (isOwner ? "owner@abms.rw" : "employee@abms.rw"),
            role,
          },
        })
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      switchRole: () => {
        set((state) => {
          if (!state.user) return state
          const nextRole =
            state.user.role === "OWNER" ? "BOUTIQUE_EMPLOYEE" : "OWNER"
          const isOwner = nextRole === "OWNER"
          return {
            user: {
              ...state.user,
              id: isOwner ? "owner-1" : "employee-1",
              name: isOwner ? "Jean Bosco" : "Alice Uwase",
              email: isOwner ? "owner@abms.rw" : "employee@abms.rw",
              role: nextRole,
            },
          }
        })
      },

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    }),
    {
      name: "abms-auth",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)