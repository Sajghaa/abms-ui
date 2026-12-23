"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { seedUsers, seedAuditLogs } from "@/lib/mock-data"
import { EXPENSE_CATEGORIES } from "@/lib/finance-store"

export const useAdminStore = create(
  persist(
    (set, get) => ({
      users: seedUsers,
      auditLogs: seedAuditLogs,
      settings: {
        currency: "RWF",
        businessName: "ABMS AgriBusiness",
        locationName: "Kigali, Rwanda",
        eggValuationMethod: "cost_of_production",
        offlineMode: false,
        units: ["Piece", "Bag", "Kg", "Tray", "Eggs"],
        expenseCategories: EXPENSE_CATEGORIES,
      },

      addAuditLog: ({ user, role, action, entity, detail }) => {
        const log = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          user: user || "System",
          role: role || "SYSTEM",
          action,
          entity: entity || "",
          detail: detail || "",
        }
        set((state) => ({ auditLogs: [log, ...state.auditLogs] }))
        return log
      },

      addUser: ({ name, email, role }) => {
        if (!name?.trim() || !email?.trim()) throw new Error("Name and email are required.")
        if (get().users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
          throw new Error("A user with this email already exists.")
        }
        const user = {
          id: crypto.randomUUID(),
          name: name.trim(),
          email: email.trim(),
          role: role || "BOUTIQUE_EMPLOYEE",
          active: true,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ users: [user, ...state.users] }))
        return user
      },

      toggleUserActive: (userId) => {
        const target = get().users.find((u) => u.id === userId)
        if (!target) throw new Error("User not found.")
        if (target.role === "OWNER") throw new Error("The owner account cannot be deactivated.")
        set((state) => ({
          users: state.users.map((u) =>
            u.id === userId ? { ...u, active: !u.active } : u
          ),
        }))
        return !target.active
      },

      updateSettings: (patch) => {
        set((state) => ({ settings: { ...state.settings, ...patch } }))
      },

      addExpenseCategory: (name) => {
        const trimmed = name?.trim()
        if (!trimmed) throw new Error("Category name is required.")
        if (get().settings.expenseCategories.includes(trimmed)) {
          throw new Error("Category already exists.")
        }
        set((state) => ({
          settings: {
            ...state.settings,
            expenseCategories: [...state.settings.expenseCategories, trimmed],
          },
        }))
        return trimmed
      },
    }),
    { name: "abms-admin" }
  )
)