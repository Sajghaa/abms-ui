// src/lib/boutique-store.js
"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  seedProducts,
  seedCustomers,
  seedSales,
  seedStockMovements,
} from "@/lib/mock-data"

function nextRef(prefix, list, pad = 4) {
  const nums = list
    .map((x) => parseInt((x.reference || "").split("-")[1], 10))
    .filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `${prefix}-${String(next).padStart(pad, "0")}`
}

export const useBoutiqueStore = create(
  persist(
    (set, get) => ({
      products: seedProducts,
      customers: seedCustomers,
      sales: seedSales,
      stockMovements: seedStockMovements,
      payments: [],

      // FR-021..FR-032, BR-001, BR-002, BR-005
      createSale: ({ items, customerId, cash, mobileMoney, credit, recordedBy }) => {
        const state = get()

        if (!items || items.length === 0) {
          throw new Error("A sale must contain at least one item (BR-001).")
        }

        for (const item of items) {
          const product = state.products.find((p) => p.id === item.productId)
          if (!product) throw new Error(`Product not found: ${item.name}`)
          if (Number(item.quantity) > product.stock) {
            throw new Error(
              `Insufficient stock for ${product.name}. Available: ${product.stock} ${product.unit} (BR-002).`
            )
          }
          if (!item.quantity || Number(item.quantity) <= 0) {
            throw new Error("Quantities must be greater than zero.")
          }
        }

        const creditNum = Number(credit || 0)
        if (creditNum > 0 && !customerId) {
          throw new Error("Credit sales require a customer to be selected (BR-005).")
        }

        const total = items.reduce(
          (s, i) => s + Number(i.quantity) * Number(i.unitPrice),
          0
        )
        const paid = Number(cash || 0) + Number(mobileMoney || 0)
        if (paid + creditNum !== total) {
          throw new Error("Payment breakdown must equal the sale total.")
        }

        const reference = nextRef("SALE", state.sales)
        const customer = state.customers.find((c) => c.id === customerId)
        const sale = {
          id: crypto.randomUUID(),
          reference,
          customerId: customerId || null,
          customerName: customer?.name || "Walk-in",
          items: items.map((i) => ({
            productId: i.productId,
            name: i.name,
            quantity: Number(i.quantity),
            unitPrice: Number(i.unitPrice),
            subtotal: Number(i.quantity) * Number(i.unitPrice),
          })),
          total,
          cash: Number(cash || 0),
          mobileMoney: Number(mobileMoney || 0),
          credit: creditNum,
          recordedBy,
          createdAt: new Date().toISOString(),
        }

        const updatedProducts = state.products.map((p) => {
          const line = items.find((i) => i.productId === p.id)
          return line ? { ...p, stock: p.stock - Number(line.quantity) } : p
        })

        const newMovements = items.map((i) => ({
          id: crypto.randomUUID(),
          productId: i.productId,
          productName: i.name,
          type: "sale",
          quantity: -Number(i.quantity),
          reason: `Sale ${reference}`,
          reference,
          recordedBy,
          createdAt: sale.createdAt,
        }))

        const updatedCustomers = state.customers.map((c) => {
          if (c.id !== customerId) return c
          return {
            ...c,
            outstandingBalance: c.outstandingBalance + creditNum,
            totalCreditSales: c.totalCreditSales + creditNum,
          }
        })

        set({
          sales: [sale, ...state.sales],
          products: updatedProducts,
          stockMovements: [...newMovements, ...state.stockMovements],
          customers: updatedCustomers,
        })

        return sale
      },

      // FR-017, BR-003
      adjustStock: ({ productId, delta, reason, recordedBy }) => {
        const state = get()
        if (!reason || reason.trim().length < 3) {
          throw new Error("A documented reason is required for stock adjustments (BR-003).")
        }
        const product = state.products.find((p) => p.id === productId)
        if (!product) throw new Error("Product not found.")
        const nextStock = product.stock + Number(delta)
        if (Number.isNaN(Number(delta)) || Number(delta) === 0) {
          throw new Error("Enter a non-zero stock change.")
        }
        if (nextStock < 0) {
          throw new Error("Stock cannot become negative.")
        }

        const updatedProducts = state.products.map((p) =>
          p.id === productId ? { ...p, stock: nextStock } : p
        )
        const movement = {
          id: crypto.randomUUID(),
          productId,
          productName: product.name,
          type: Number(delta) > 0 ? "adjustment-in" : "adjustment-out",
          quantity: Number(delta),
          reason,
          reference: null,
          recordedBy,
          createdAt: new Date().toISOString(),
        }

        set({
          products: updatedProducts,
          stockMovements: [movement, ...state.stockMovements],
        })
        return movement
      },

      // FR-037, FR-038, BR-006
      recordCustomerPayment: ({ customerId, amount, method, recordedBy }) => {
        const state = get()
        const customer = state.customers.find((c) => c.id === customerId)
        if (!customer) throw new Error("Customer not found.")
        const amt = Number(amount)
        if (!amt || amt <= 0) throw new Error("Payment amount must be positive.")
        if (amt > customer.outstandingBalance) {
          throw new Error("Payment exceeds the outstanding balance.")
        }

        const updatedCustomers = state.customers.map((c) =>
          c.id === customerId
            ? { ...c, outstandingBalance: c.outstandingBalance - amt }
            : c
        )

        const payment = {
          id: crypto.randomUUID(),
          reference: `PAY-${String(state.payments.length + 1).padStart(4, "0")}`,
          customerId,
          customerName: customer.name,
          amount: amt,
          method,
          recordedBy,
          createdAt: new Date().toISOString(),
        }

        set({
          customers: updatedCustomers,
          payments: [payment, ...state.payments],
        })
        return payment
      },

      // FR-033, FR-034
      addCustomer: ({ name, phone }) => {
        const state = get()
        const customer = {
          id: crypto.randomUUID(),
          name,
          phone: phone || "",
          outstandingBalance: 0,
          totalCreditSales: 0,
          createdAt: new Date().toISOString(),
        }
        set({ customers: [customer, ...state.customers] })
        return customer
      },

      // FR-007..FR-012
      addProduct: ({ name, category, unit, buyPrice, sellPrice, stock, reorderLevel }) => {
        const state = get()
        const product = {
          id: crypto.randomUUID(),
          name,
          category,
          unit,
          buyPrice: Number(buyPrice || 0),
          sellPrice: Number(sellPrice || 0),
          stock: Number(stock || 0),
          reorderLevel: Number(reorderLevel || 0),
          active: true,
        }
        set({ products: [product, ...state.products] })
        return product
      },
    }),
    { name: "abms-boutique" }
  )
)