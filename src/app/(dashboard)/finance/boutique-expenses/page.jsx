"use client"

import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { ExpenseManager } from "@/components/finance/expense-manager"
import { useAuthStore } from "@/lib/store"
import { can } from "@/lib/permissions"

export default function BoutiqueExpensesPage() {
  return (
    <AuthGate permission="boutique.expenses.record">
      <BoutiqueExpensesContent />
    </AuthGate>
  )
}

function BoutiqueExpensesContent() {
  const { user } = useAuthStore()
  const canViewHistory = can(user?.role, "finance.expenses.boutique")

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Boutique Expenses"
        subtitle="Shop operating expenses â€” recorded separately from farm (BR-014)"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <ExpenseManager location="BOUTIQUE" canViewHistory={canViewHistory} />
      </main>
    </div>
  )
}