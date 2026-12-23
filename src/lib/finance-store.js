"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export const EXPENSE_CATEGORIES = [
  "Feed & Nutrition",
  "Veterinary & Health",
  "Labor & Wages",
  "Utilities",
  "Transport",
  "Packaging",
  "Rent & Facilities",
  "Maintenance",
  "Other",
]

export const seedExpenses = [
  { id: "exp-1", location: "BOUTIQUE", category: "Utilities", amount: 12000, description: "Electricity bill — December", date: "2026-12-20", paymentMethod: "mobile_money", recordedBy: "Jean Bosco", createdAt: "2026-12-20T10:00:00Z" },
  { id: "exp-2", location: "BOUTIQUE", category: "Packaging", amount: 8500, description: "Paper bags and egg trays", date: "2026-12-18", paymentMethod: "cash", recordedBy: "Alice Uwase", createdAt: "2026-12-18T14:00:00Z" },
  { id: "exp-3", location: "BOUTIQUE", category: "Labor & Wages", amount: 45000, description: "Part-time helper — December", date: "2026-12-15", paymentMethod: "cash", recordedBy: "Jean Bosco", createdAt: "2026-12-15T09:00:00Z" },
  { id: "exp-4", location: "FARM", category: "Veterinary & Health", amount: 15000, description: "Vet visit and antibiotic — PIG-045", date: "2026-12-19", paymentMethod: "cash", recordedBy: "Jean Bosco", createdAt: "2026-12-19T11:00:00Z" },
  { id: "exp-5", location: "FARM", category: "Feed & Nutrition", amount: 64000, description: "Emergency feed top-up", date: "2026-12-17", paymentMethod: "mobile_money", recordedBy: "Jean Bosco", createdAt: "2026-12-17T08:30:00Z" },
  { id: "exp-6", location: "FARM", category: "Labor & Wages", amount: 60000, description: "Farm worker — December", date: "2026-12-15", paymentMethod: "cash", recordedBy: "Jean Bosco", createdAt: "2026-12-15T09:30:00Z" },
  { id: "exp-7", location: "FARM", category: "Transport", amount: 18000, description: "Feed transport from supplier", date: "2026-12-12", paymentMethod: "cash", recordedBy: "Jean Bosco", createdAt: "2026-12-12T16:00:00Z" },
]

export const seedSupplierPayables = [
  {
    id: "pay-1",
    supplierName: "Kigali Poultry Supply",
    description: "Egg purchase EGG-PUR-20261220-001",
    amount: 140000,
    paidAmount: 0,
    dueDate: "2026-12-30",
    createdAt: "2026-12-20T10:05:00Z",
  },
  {
    id: "pay-2",
    supplierName: "Rwanda Feed Mills",
    description: "Layer mash — 10 bags",
    amount: 160000,
    paidAmount: 60000,
    dueDate: "2026-12-28",
    createdAt: "2026-12-18T09:00:00Z",
  },
]

export const seedSupplierPayments = [
  {
    id: "spay-1",
    payableId: "pay-2",
    supplierName: "Rwanda Feed Mills",
    amount: 60000,
    method: "mobile_money",
    date: "2026-12-19",
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-19T10:00:00Z",
  },
]

export const useFinanceStore = create(
  persist(
    (set, get) => ({
      expenses: seedExpenses,
      supplierPayables: seedSupplierPayables,
      supplierPayments: seedSupplierPayments,

      // FR-101..FR-105
      addExpense: ({ location, category, amount, description, date, paymentMethod, recordedBy }) => {
        const amt = Number(amount)
        if (!amt || amt <= 0) throw new Error("Amount must be positive.")
        if (!description?.trim()) throw new Error("Description is required.")
        if (!["BOUTIQUE", "FARM"].includes(location)) throw new Error("Invalid location.")

        const expense = {
          id: crypto.randomUUID(),
          location,
          category: category || "Other",
          amount: amt,
          description: description.trim(),
          date: date || new Date().toISOString().slice(0, 10),
          paymentMethod: paymentMethod || "cash",
          recordedBy,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ expenses: [expense, ...state.expenses] }))
        return expense
      },

            // Called by boutique purchases when unpaid balance exists
      addSupplierPayable: ({
        supplierName,
        description,
        amount,
        paidAmount = 0,
        dueDate,
        sourceReference,
      }) => {
        const amt = Number(amount)
        const paid = Number(paidAmount || 0)
        if (!amt || amt <= 0) throw new Error("Payable amount must be positive.")
        if (!supplierName?.trim()) throw new Error("Supplier name is required.")

        const state = get()
        const payable = {
          id: crypto.randomUUID(),
          supplierName: supplierName.trim(),
          description: description || `Purchase ${sourceReference || ""}`.trim(),
          amount: amt,
          paidAmount: paid,
          dueDate: dueDate || "",
          sourceReference: sourceReference || null,
          createdAt: new Date().toISOString(),
        }

        const payments = [...state.supplierPayments]
        if (paid > 0) {
          payments.unshift({
            id: crypto.randomUUID(),
            payableId: payable.id,
            supplierName: payable.supplierName,
            amount: paid,
            method: "cash",
            date: new Date().toISOString().slice(0, 10),
            recordedBy: "System (purchase)",
            createdAt: new Date().toISOString(),
          })
        }

        set({
          supplierPayables: [payable, ...state.supplierPayables],
          supplierPayments: payments,
        })
        return payable
      },

      recordSupplierPayment: ({ payableId, amount, method, recordedBy }) => {
        const state = get()
        const payable = state.supplierPayables.find((p) => p.id === payableId)
        if (!payable) throw new Error("Payable not found.")
        const remaining = payable.amount - payable.paidAmount
        const amt = Number(amount)
        if (!amt || amt <= 0) throw new Error("Payment amount must be positive.")
        if (amt > remaining) throw new Error("Payment exceeds remaining payable balance.")

        const payment = {
          id: crypto.randomUUID(),
          payableId,
          supplierName: payable.supplierName,
          amount: amt,
          method: method || "cash",
          date: new Date().toISOString().slice(0, 10),
          recordedBy,
          createdAt: new Date().toISOString(),
        }

        set({
          supplierPayables: state.supplierPayables.map((p) =>
            p.id === payableId ? { ...p, paidAmount: p.paidAmount + amt } : p
          ),
          supplierPayments: [payment, ...state.supplierPayments],
        })
        return payment
      },
    }),
        {
      name: "abms-finance",
      merge: (persisted, current) => ({
        ...current,
        ...persisted,
        expenses: persisted?.expenses ?? current.expenses,
        supplierPayables: persisted?.supplierPayables ?? current.supplierPayables,
        supplierPayments: persisted?.supplierPayments ?? current.supplierPayments,
      }),
    }
  )
)