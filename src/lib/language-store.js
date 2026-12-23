"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export const useLanguageStore = create(
  persist(
    (set) => ({
      language: "en",
      setLanguage: (language) => set({ language }),
    }),
    {
      name: "abms-language",
      merge: (persisted, current) => ({
        ...current,
        language: persisted?.language || "en",
      }),
    }
  )
)