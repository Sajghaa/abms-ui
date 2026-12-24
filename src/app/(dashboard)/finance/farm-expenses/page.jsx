"use client"

import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { ExpenseManager } from "@/components/finance/expense-manager"

export default function FarmExpensesPage() {
  return (
    <AuthGate permission="finance.expenses.farm">
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar
          title="Farm Expenses"
          subtitle="Farm operating expenses â€” recorded separately from boutique (BR-014)"
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
          <ExpenseManager location="FARM" canViewHistory={true} />
        </main>
      </div>
    </AuthGate>
  )
}