"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/store"
import { can } from "@/lib/permissions"

export function RoleGuard({ permission, children }) {
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated || !user) {
      router.replace("/login")
      return
    }
    if (permission && !can(user.role, permission)) {
      router.replace("/dashboard")
    }
  }, [isAuthenticated, user, permission, router])

  if (!isAuthenticated || !user) return null
  if (permission && !can(user.role, permission)) return null

  return children
}