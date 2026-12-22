"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/store"

export default function RootPage() {
  const router = useRouter()
  const { isAuthenticated, hasHydrated } = useAuthStore()

  useEffect(() => {
    if (!hasHydrated) return
    router.replace(isAuthenticated ? "/dashboard" : "/login")
  }, [hasHydrated, isAuthenticated, router])

  return null
}