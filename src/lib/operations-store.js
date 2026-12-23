"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  seedEggBatches,
  seedTransfers,
  seedFarmFeed,
  seedFeedConsumption,
  seedFarmSales,
} from "@/lib/mock-data"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { useFarmStore } from "@/lib/farm-store"

function nextRef(prefix, list, pad = 4) {
  const nums = list
    .map((x) => parseInt((x.reference || "").split("-")[1], 10))
    .filter((n) => !Number.isNaN(n))
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `${prefix}-${String(next).padStart(pad, "0")}`
}

export function getBatchUsed(batch) {
  return batch.distributions.reduce((s, d) => s + Number(d.quantity), 0)
}

export function getBatchRemaining(batch) {
  if (batch.source !== "FARM") return 0
  return batch.quantity - getBatchUsed(batch)
}

export function getBatchBreakdown(batch) {
  const sum = (t) =>
    batch.distributions
      .filter((d) => d.type === t)
      .reduce((s, d) => s + Number(d.quantity), 0)
  return {
    transferred: sum("transfer"),
    soldDirect: sum("farm_sale"),
    damaged: sum("damaged"),
    remaining: getBatchRemaining(batch),
  }
}

export const useOperationsStore = create(
  persist(
    (set, get) => ({
      eggBatches: seedEggBatches,
      transfers: seedTransfers,
      farmFeed: seedFarmFeed,
      feedConsumption: seedFeedConsumption,
      farmSales: seedFarmSales,

      // FR-046..FR-049 — record daily egg production as a farm batch
      recordEggProduction: ({ henGroupId, date, quantity, costPerTray, recordedBy }) => {
        const state = get()
        const henGroup = useFarmStore.getState().henGroups.find((g) => g.id === henGroupId)
        if (!henGroup) throw new Error("Hen group not found.")

        const qty = Number(quantity)
        if (!qty || qty <= 0) throw new Error("Quantity must be positive.")

        const batchDate = date || new Date().toISOString().slice(0, 10)
        const yyyy = batchDate.slice(0, 4)
        const mmdd = batchDate.slice(5, 7) + batchDate.slice(8, 10)
        const hgCode = henGroup.reference.replace("-", "")
        const baseRef = `EGG-${yyyy}-${mmdd}-${hgCode}`
        let ref = baseRef
        let counter = 1
        while (state.eggBatches.some((b) => b.reference === ref)) {
          ref = `${baseRef}-${counter++}`
        }

        const batch = {
          id: crypto.randomUUID(),
          reference: ref,
          source: "FARM",
          henGroupId,
          henGroupReference: henGroup.reference,
          date: batchDate,
          quantity: qty,
          unit: "Tray",
          costPerTray: Number(costPerTray || 3200),
          recordedBy,
          createdAt: new Date().toISOString(),
          distributions: [],
        }

        set({ eggBatches: [batch, ...state.eggBatches] })
        return batch
      },

      // FR-050 + BR-008 — purchased batches go straight to boutique inventory
      recordEggPurchase: ({ supplierName, date, quantity, costPerTray, recordedBy }) => {
        const state = get()
        const qty = Number(quantity)
        if (!qty || qty <= 0) throw new Error("Quantity must be positive.")
        if (!supplierName || !supplierName.trim()) {
          throw new Error("Supplier name is required.")
        }

        const purchaseDate = date || new Date().toISOString().slice(0, 10)
        const yyyymmdd = purchaseDate.replace(/-/g, "")
        const baseRef = `EGG-PUR-${yyyymmdd}-`
        let counter = 1
        while (
          state.eggBatches.some(
            (b) => b.reference === `${baseRef}${String(counter).padStart(3, "0")}`
          )
        ) {
          counter++
        }
        const ref = `${baseRef}${String(counter).padStart(3, "0")}`

        const cost = Number(costPerTray || 3500)
        const batch = {
          id: crypto.randomUUID(),
          reference: ref,
          source: "PURCHASED",
          supplierName: supplierName.trim(),
          date: purchaseDate,
          quantity: qty,
          unit: "Tray",
          costPerTray: cost,
          totalCost: qty * cost,
          recordedBy,
          createdAt: new Date().toISOString(),
          distributions: [],
        }

        const boutique = useBoutiqueStore.getState()
        const purchasedEggs = boutique.products.find((p) =>
          p.name.toLowerCase().includes("purchased eggs")
        )
        if (purchasedEggs) {
          boutique.adjustStock({
            productId: purchasedEggs.id,
            delta: qty,
            reason: `Egg purchase ${ref} from ${supplierName.trim()}`,
            recordedBy,
          })
        }

        set({ eggBatches: [batch, ...state.eggBatches] })
        return batch
      },

      // FR-051..FR-054, BR-007, BR-009 — distribute a farm batch
      distributeEggBatch: ({
        eggBatchId,
        type,
        quantity,
        unitPrice,
        customerName,
        paymentMethod,
        note,
        recordedBy,
      }) => {
        const state = get()
        const batch = state.eggBatches.find((b) => b.id === eggBatchId)
        if (!batch) throw new Error("Egg batch not found.")
        if (batch.source !== "FARM") {
          throw new Error("Only farm-produced batches can be distributed this way.")
        }

        const qty = Number(quantity)
        if (!qty || qty <= 0) throw new Error("Quantity must be positive.")

        const remaining = getBatchRemaining(batch)
        if (qty > remaining) {
          throw new Error(
            `Cannot distribute ${qty}. Only ${remaining} tray(s) remaining in ${batch.reference}.`
          )
        }

        const date = new Date().toISOString().slice(0, 10)
        const distribution = {
          id: crypto.randomUUID(),
          type,
          quantity: qty,
          date,
          recordedBy,
        }

        if (type === "transfer") {
          const transferRef = nextRef("TRF", state.transfers)
          const transfer = {
            id: crypto.randomUUID(),
            reference: transferRef,
            direction: "farm_to_boutique",
            productType: "eggs",
            productName: "Farm Eggs (Tray of 30)",
            eggBatchId: batch.id,
            eggBatchReference: batch.reference,
            quantity: qty,
            unit: "Tray",
            sourceLocation: "Farm",
            destinationLocation: "Boutique",
            date,
            isInternal: true,
            affectsRevenue: false,
            notes: note || "Egg transfer",
            recordedBy,
            createdAt: new Date().toISOString(),
          }
          distribution.reference = transferRef

          const boutique = useBoutiqueStore.getState()
          const farmEggs = boutique.products.find((p) =>
            p.name.toLowerCase().includes("farm eggs")
          )
          if (farmEggs) {
            boutique.adjustStock({
              productId: farmEggs.id,
              delta: qty,
              reason: `Internal transfer ${transferRef} from farm (BR-007: not revenue)`,
              recordedBy,
            })
          }

          set({
            eggBatches: state.eggBatches.map((b) =>
              b.id === eggBatchId
                ? { ...b, distributions: [...b.distributions, distribution] }
                : b
            ),
            transfers: [transfer, ...state.transfers],
          })
          return { transfer, distribution }
        }

        if (type === "farm_sale") {
          const saleRef = nextRef("FSALE", state.farmSales)
          const price = Number(unitPrice || 0)
          if (price <= 0) throw new Error("Unit price must be positive.")
          const total = qty * price

          const sale = {
            id: crypto.randomUUID(),
            reference: saleRef,
            eggBatchId: batch.id,
            eggBatchReference: batch.reference,
            productName: "Farm Eggs (Tray of 30)",
            quantity: qty,
            unitPrice: price,
            total,
            customerName: customerName || "Walk-in",
            paymentMethod: paymentMethod || "cash",
            date,
            recordedBy,
            createdAt: new Date().toISOString(),
          }
          distribution.reference = saleRef
          distribution.amount = total

          set({
            eggBatches: state.eggBatches.map((b) =>
              b.id === eggBatchId
                ? { ...b, distributions: [...b.distributions, distribution] }
                : b
            ),
            farmSales: [sale, ...state.farmSales],
          })
          return { sale, distribution }
        }

        if (type === "damaged") {
          distribution.note = note || "Damaged / broken"
          set({
            eggBatches: state.eggBatches.map((b) =>
              b.id === eggBatchId
                ? { ...b, distributions: [...b.distributions, distribution] }
                : b
            ),
          })
          return { distribution }
        }

        throw new Error("Invalid distribution type.")
      },

      // FR-090, BR-007, BR-013 — boutique feed stock → farm feed inventory
      transferFeedFromBoutique: ({ boutiqueProductId, quantity, recordedBy }) => {
        const state = get()
        const boutique = useBoutiqueStore.getState()
        const product = boutique.products.find((p) => p.id === boutiqueProductId)
        if (!product) throw new Error("Boutique product not found.")

        const qty = Number(quantity)
        if (!qty || qty <= 0) throw new Error("Quantity must be positive.")
        if (qty > product.stock) {
          throw new Error(
            `Insufficient boutique stock. Available: ${product.stock} ${product.unit}.`
          )
        }

        boutique.adjustStock({
          productId: boutiqueProductId,
          delta: -qty,
          reason: "Internal transfer to farm (feed) — BR-007 not revenue",
          recordedBy,
        })

        const feedName = product.name.replace(/\s*\(.*\)\s*/g, "").trim()
        const existing = state.farmFeed.find(
          (f) => f.name.toLowerCase() === feedName.toLowerCase()
        )

        let updatedFeed
        if (existing) {
          updatedFeed = state.farmFeed.map((f) =>
            f.id === existing.id
              ? { ...f, quantity: f.quantity + qty, avgCostPerUnit: product.buyPrice }
              : f
          )
        } else {
          updatedFeed = [
            ...state.farmFeed,
            {
              id: crypto.randomUUID(),
              name: feedName,
              unit: product.unit,
              quantity: qty,
              avgCostPerUnit: product.buyPrice,
              reorderLevel: 3,
            },
          ]
        }

        const transferRef = nextRef("TRF", state.transfers)
        const transfer = {
          id: crypto.randomUUID(),
          reference: transferRef,
          direction: "boutique_to_farm",
          productType: "feed",
          productId: boutiqueProductId,
          productName: product.name,
          quantity: qty,
          unit: product.unit,
          sourceLocation: "Boutique",
          destinationLocation: "Farm",
          date: new Date().toISOString().slice(0, 10),
          isInternal: true,
          affectsRevenue: false,
          notes: "Feed transfer to farm",
          recordedBy,
          createdAt: new Date().toISOString(),
        }

        set({
          farmFeed: updatedFeed,
          transfers: [transfer, ...state.transfers],
        })
        return transfer
      },

      // FR-089 — direct farm feed purchase
      addFarmFeedPurchase: ({ name, quantity, unit, costPerUnit, supplierName, recordedBy }) => {
        const state = get()
        const qty = Number(quantity)
        if (!qty || qty <= 0) throw new Error("Quantity must be positive.")
        if (!name || !name.trim()) throw new Error("Feed name is required.")

        const cost = Number(costPerUnit || 0)
        const existing = state.farmFeed.find(
          (f) => f.name.toLowerCase() === name.trim().toLowerCase()
        )

        let updatedFeed
        if (existing) {
          const totalQty = existing.quantity + qty
          const avgCost =
            (existing.quantity * existing.avgCostPerUnit + qty * cost) / totalQty
          updatedFeed = state.farmFeed.map((f) =>
            f.id === existing.id
              ? { ...f, quantity: totalQty, avgCostPerUnit: Math.round(avgCost) }
              : f
          )
        } else {
          updatedFeed = [
            ...state.farmFeed,
            {
              id: crypto.randomUUID(),
              name: name.trim(),
              unit: unit || "Bag",
              quantity: qty,
              avgCostPerUnit: cost,
              reorderLevel: 3,
            },
          ]
        }

        set({ farmFeed: updatedFeed })
        return { name: name.trim(), quantity: qty, supplierName }
      },

      // FR-091..FR-094, BR-013 — feed consumption by hen/pig group
      recordFeedConsumption: ({
        feedId,
        quantity,
        targetType,
        targetId,
        targetName,
        date,
        recordedBy,
      }) => {
        const state = get()
        const feed = state.farmFeed.find((f) => f.id === feedId)
        if (!feed) throw new Error("Feed not found.")

        const qty = Number(quantity)
        if (!qty || qty <= 0) throw new Error("Quantity must be positive.")
        if (qty > feed.quantity) {
          throw new Error(
            `Insufficient ${feed.name}. Available: ${feed.quantity} ${feed.unit}.`
          )
        }

        const totalCost = qty * feed.avgCostPerUnit

        const record = {
          id: crypto.randomUUID(),
          feedId,
          feedName: feed.name,
          date: date || new Date().toISOString().slice(0, 10),
          quantity: qty,
          unit: feed.unit,
          targetType,
          targetId,
          targetName,
          costPerUnit: feed.avgCostPerUnit,
          totalCost,
          recordedBy,
          createdAt: new Date().toISOString(),
        }

        const updatedFeed = state.farmFeed.map((f) =>
          f.id === feedId ? { ...f, quantity: f.quantity - qty } : f
        )

        set({
          farmFeed: updatedFeed,
          feedConsumption: [record, ...state.feedConsumption],
        })
        return record
      },
    }),
    { name: "abms-operations" }
  )
)

// Safe read of hen groups without importing farm-store statically (avoids circular init)
function useFarmStoreSafeHenGroups() {
  // Lazy require to avoid circular module init order issues
  // eslint-disable-next-line global-require
  const { useFarmStore } = require("@/lib/farm-store")
  return useFarmStore.getState().henGroups
}