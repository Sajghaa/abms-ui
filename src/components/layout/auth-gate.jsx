// src/components/layout/auth-gate.jsx
"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/store"
import { can } from "@/lib/permissions"

function GateSkeleton() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="h-16 border-b" />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-lg bg-muted/40 animate-pulse" />
          ))}
        </div>
        <div className="h-[320px] rounded-lg bg-muted/40 animate-pulse" />
      </main>
    </div>
  )
}

export function AuthGate({ permission, children }) {
  const router = useRouter()
  const { isAuthenticated, user, hasHydrated } = useAuthStore()

  useEffect(() => {
    if (!hasHydrated) return
    if (!isAuthenticated || !user) {
      router.replace("/login")
      return
    }
    if (permission && !can(user.role, permission)) {
      router.replace("/dashboard")
    }
  }, [hasHydrated, isAuthenticated, user, permission, router])

  if (!hasHydrated) return <GateSkeleton />
  if (!isAuthenticated || !user) return <GateSkeleton />
  if (permission && !can(user.role, permission)) return <GateSkeleton />

  return children
}