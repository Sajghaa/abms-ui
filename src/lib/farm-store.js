// src/lib/farm-store.js
"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  seedHenGroups,
  seedPigGroups,
  seedPigs,
  seedHealthRecords,
  seedPregnancies,
  seedFarrowings,
} from "@/lib/mock-data"

export const useFarmStore = create(
  persist(
    (set, get) => ({
      henGroups: seedHenGroups,
      pigGroups: seedPigGroups,
      pigs: seedPigs,
      healthRecords: seedHealthRecords,
      pregnancies: seedPregnancies,
      farrowings: seedFarrowings,

      // FR-059, FR-060, BR-010
      recordHenAddition: ({ groupId, quantity, date, note, recordedBy }) => {
        const qty = Number(quantity)
        if (!qty || qty <= 0) throw new Error("Quantity must be positive.")
        const group = get().henGroups.find((g) => g.id === groupId)
        if (!group) throw new Error("Hen group not found.")

        const addition = {
          id: crypto.randomUUID(),
          date: date || new Date().toISOString().slice(0, 10),
          quantity: qty,
          note: note || "",
          recordedBy,
        }
        set((state) => ({
          henGroups: state.henGroups.map((g) =>
            g.id === groupId
              ? {
                  ...g,
                  currentQuantity: g.currentQuantity + qty,
                  additions: [addition, ...g.additions],
                }
              : g
          ),
        }))
        return addition
      },

      recordHenDeath: ({ groupId, quantity, date, cause, recordedBy }) => {
        const qty = Number(quantity)
        if (!qty || qty <= 0) throw new Error("Quantity must be positive.")
        const group = get().henGroups.find((g) => g.id === groupId)
        if (!group) throw new Error("Hen group not found.")
        if (qty > group.currentQuantity) {
          throw new Error("Deaths cannot exceed current population (BR-010).")
        }

        const death = {
          id: crypto.randomUUID(),
          date: date || new Date().toISOString().slice(0, 10),
          quantity: qty,
          cause: cause || "",
          recordedBy,
        }
        set((state) => ({
          henGroups: state.henGroups.map((g) =>
            g.id === groupId
              ? {
                  ...g,
                  currentQuantity: g.currentQuantity - qty,
                  deaths: [death, ...g.deaths],
                }
              : g
          ),
        }))
        return death
      },

      // FR-056, FR-057
      addHenGroup: ({ reference, name, initialQuantity, status }) => {
        const qty = Number(initialQuantity)
        if (!reference?.trim() || !name?.trim()) throw new Error("Reference and name required.")
        if (!qty || qty <= 0) throw new Error("Initial quantity must be positive.")
        if (get().henGroups.some((g) => g.reference.toLowerCase() === reference.trim().toLowerCase())) {
          throw new Error("Hen group reference already exists.")
        }
        const group = {
          id: crypto.randomUUID(),
          reference: reference.trim(),
          name: name.trim(),
          initialQuantity: qty,
          currentQuantity: qty,
          status: status || "Growing",
          additions: [],
          deaths: [],
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ henGroups: [group, ...state.henGroups] }))
        return group
      },

      // FR-063..FR-067
      addPigGroup: ({ reference, name, description }) => {
        if (!reference?.trim() || !name?.trim()) throw new Error("Reference and name required.")
        if (get().pigGroups.some((g) => g.reference.toLowerCase() === reference.trim().toLowerCase())) {
          throw new Error("Pig group reference already exists.")
        }
        const group = {
          id: crypto.randomUUID(),
          reference: reference.trim(),
          name: name.trim(),
          description: description || "",
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ pigGroups: [group, ...state.pigGroups] }))
        return group
      },

      // FR-068..FR-074
      registerPig: ({ tag, name, groupId, breed, sex, dob, source, purchaseCost }) => {
        if (!tag?.trim()) throw new Error("Pig identification number is required.")
        if (get().pigs.some((p) => p.tag.toLowerCase() === tag.trim().toLowerCase())) {
          throw new Error("Pig identification number already exists.")
        }
        if (!["MALE", "FEMALE"].includes(sex)) throw new Error("Sex must be MALE or FEMALE.")
        const pig = {
          id: crypto.randomUUID(),
          tag: tag.trim(),
          name: name?.trim() || "",
          groupId: groupId || null,
          breed: breed || "",
          sex,
          dob: dob || "",
          source: source || "",
          purchaseCost: Number(purchaseCost || 0),
          status: "Healthy",
          statusHistory: [],
          weightLogs: [],
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ pigs: [pig, ...state.pigs] }))
        return pig
      },

      // FR-073, FR-074, BR-011, BR-012
      updatePigStatus: ({ pigId, status, note, recordedBy }) => {
        const pig = get().pigs.find((p) => p.id === pigId)
        if (!pig) throw new Error("Pig not found.")
        if (status === "Pregnant" && pig.sex !== "FEMALE") {
          throw new Error("Pregnancy status is applicable only to female pigs (BR-012).")
        }
        if (pig.status === status) return pig

        const entry = {
          id: crypto.randomUUID(),
          from: pig.status,
          to: status,
          date: new Date().toISOString().slice(0, 10),
          note: note || "",
          recordedBy,
        }
        const updated = {
          ...pig,
          status,
          statusHistory: [entry, ...pig.statusHistory],
        }
        set((state) => ({
          pigs: state.pigs.map((p) => (p.id === pigId ? updated : p)),
        }))
        return updated
      },

      // FR-075..FR-079
      addHealthRecord: ({
        pigId,
        date,
        symptoms,
        notes,
        treatment,
        medication,
        treatmentDate,
        recoveryStatus,
        vetVisitCost,
        recordedBy,
      }) => {
        const pig = get().pigs.find((p) => p.id === pigId)
        if (!pig) throw new Error("Pig not found.")
        if (!symptoms?.trim()) throw new Error("Symptoms/observation is required.")

        const record = {
          id: crypto.randomUUID(),
          pigId,
          pigTag: pig.tag,
          date: date || new Date().toISOString().slice(0, 10),
          symptoms: symptoms.trim(),
          notes: notes || "",
          treatment: treatment || "",
          medication: medication || "",
          treatmentDate: treatmentDate || date || new Date().toISOString().slice(0, 10),
          recoveryStatus: recoveryStatus || "Under treatment",
          vetVisitCost: Number(vetVisitCost || 0),
          recordedBy,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({
          healthRecords: [record, ...state.healthRecords],
        }))
        return record
      },

      // FR-080..FR-083, BR-012
      recordPregnancy: ({
        pigId,
        breedingDate,
        confirmationDate,
        expectedFarrowingDate,
        notes,
      }) => {
        const pig = get().pigs.find((p) => p.id === pigId)
        if (!pig) throw new Error("Pig not found.")
        if (pig.sex !== "FEMALE") {
          throw new Error("Pregnancy records are applicable only to female pigs (BR-012).")
        }
        const pregnancy = {
          id: crypto.randomUUID(),
          pigId,
          pigTag: pig.tag,
          breedingDate: breedingDate || "",
          confirmationDate: confirmationDate || "",
          expectedFarrowingDate: expectedFarrowingDate || "",
          status: confirmationDate ? "Pregnant" : "Suspected",
          notes: notes || "",
        }
        set((state) => ({
          pregnancies: [pregnancy, ...state.pregnancies],
          pigs: state.pigs.map((p) =>
            p.id === pigId && confirmationDate ? { ...p, status: "Pregnant" } : p
          ),
        }))
        return pregnancy
      },

      // FR-084..FR-087
      recordFarrowing: ({
        pigId,
        farrowingDate,
        born,
        surviving,
        stillborn,
        notes,
        recordedBy,
      }) => {
        const pig = get().pigs.find((p) => p.id === pigId)
        if (!pig) throw new Error("Pig not found.")
        if (pig.sex !== "FEMALE") {
          throw new Error("Farrowing records are applicable only to female pigs.")
        }
        const b = Number(born)
        const s = Number(surviving)
        const st = Number(stillborn)
        if (!b || b <= 0) throw new Error("Number of piglets born must be positive.")
        if (s + st !== b) {
          throw new Error("Surviving + stillborn must equal total born.")
        }

        const record = {
          id: crypto.randomUUID(),
          pigId,
          pigTag: pig.tag,
          farrowingDate: farrowingDate || new Date().toISOString().slice(0, 10),
          born: b,
          surviving: s,
          stillborn: st,
          notes: notes || "",
          recordedBy,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({
          farrowings: [record, ...state.farrowings],
          pregnancies: state.pregnancies.map((pr) =>
            pr.pigId === pigId && pr.status === "Pregnant"
              ? { ...pr, status: "Delivered" }
              : pr
          ),
          pigs: state.pigs.map((p) =>
            p.id === pigId ? { ...p, status: "Healthy" } : p
          ),
        }))
        return record
      },
    }),
    { name: "abms-farm" }
  )
)