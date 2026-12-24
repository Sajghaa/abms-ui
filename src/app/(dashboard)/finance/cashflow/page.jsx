"use client"

import { useState } from "react"
import { ArrowDownCircle, ArrowUpCircle, Wallet } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DateRangeFilter } from "@/app/(dashboard)/finance/date-range-filter"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { useOperationsStore } from "@/lib/operations-store"
import { useFinanceStore } from "@/lib/finance-store"
import { computeFinancials } from "@/lib/finance-calc"
import { formatRWF, formatDate } from "@/lib/format"

export default function CashFlowPage() {
  return (
    <AuthGate permission="finance.cashflow">
      <CashFlowContent />
    </AuthGate>
  )
}

function CashFlowContent() {
  const boutique = useBoutiqueStore()
  const operations = useOperationsStore()
  const finance = useFinanceStore()

  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")

  const fin = computeFinancials({
    sales: boutique.sales,
    products: boutique.products,
    farmSales: operations.farmSales,
    eggBatches: operations.eggBatches,
    expenses: finance.expenses,
    customers: boutique.customers,
    supplierPayables: finance.supplierPayables,
    supplierPayments: finance.supplierPayments,
    customerPayments: boutique.payments,
    from,
    to,
  })

  const movements = []
  fin.fSales.forEach((s) => {
    const amt = Number(s.cash || 0) + Number(s.mobileMoney || 0)
    if (amt > 0) {
      movements.push({
        id: `sale-${s.id}`,
        date: s.createdAt,
        label: `Sale ${s.reference} â€” cash / mobile money`,
        amount: amt,
        direction: "in",
      })
    }
  })
  fin.fFarmSales.forEach((s) => {
    movements.push({
      id: `fsale-${s.id}`,
      date: s.createdAt || s.date,
      label: `Farm sale ${s.reference}`,
      amount: Number(s.total || 0),
      direction: "in",
    })
  })
  fin.fCustomerPayments.forEach((p) => {
    movements.push({
      id: `cpay-${p.id}`,
      date: p.createdAt,
      label: `Customer payment â€” ${p.customerName || p.reference}`,
      amount: Number(p.amount || 0),
      direction: "in",
    })
  })
  fin.fExpenses.forEach((e) => {
    movements.push({
      id: `exp-${e.id}`,
      date: e.createdAt || e.date,
      label: `Expense: ${e.category} â€” ${e.description}`,
      amount: Number(e.amount || 0),
      direction: "out",
    })
  })
  fin.fSupplierPayments.forEach((p) => {
    movements.push({
      id: `spay-${p.id}`,
      date: p.createdAt || p.date,
      label: `Supplier payment â€” ${p.supplierName}`,
      amount: Number(p.amount || 0),
      direction: "out",
    })
  })
  movements.sort((a, b) => String(b.date).localeCompare(String(a.date)))

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Cash Flow"
        subtitle="Cash received vs cash paid â€” credit sales excluded from cash in"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex justify-end">
          <DateRangeFilter
            from={from}
            to={to}
            onFromChange={setFrom}
            onToChange={setTo}
            onClear={() => { setFrom(""); setTo("") }}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Cash In</p>
              <ArrowDownCircle className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatRWF(fin.cashIn)}</p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Cash Out</p>
              <ArrowUpCircle className="h-4 w-4 text-destructive" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatRWF(fin.cashOut)}</p>
          </Card>
          <Card className="p-5 bg-primary/5 border-primary/20">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Net Cash Flow</p>
              <Wallet className="h-4 w-4 text-primary" />
            </div>
            <p
              className={`mt-2 text-2xl font-bold ${
                fin.netCashFlow >= 0 ? "" : "text-destructive"
              }`}
            >
              {formatRWF(fin.netCashFlow)}
            </p>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Cash Flow Breakdown</CardTitle>
            <CardDescription>FR-114 â€” cash received vs credit sales</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 text-sm">
              <div className="space-y-2">
                <p className="font-semibold">Cash In</p>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Boutique sales (cash + MoMo)</span>
                  <span>{formatRWF(fin.cashBreakdown.boutiqueCash)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Direct farm sales</span>
                  <span>{formatRWF(fin.cashBreakdown.farmCash)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Customer debt payments received</span>
                  <span>{formatRWF(fin.cashBreakdown.customerCash)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t font-semibold">
                  <span>Total Cash In</span>
                  <span>{formatRWF(fin.cashIn)}</span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="font-semibold">Cash Out</p>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Operating expenses paid</span>
                  <span>{formatRWF(fin.cashBreakdown.expensesPaid)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Supplier payable payments</span>
                  <span>{formatRWF(fin.cashBreakdown.supplierCash)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t font-semibold">
                  <span>Total Cash Out</span>
                  <span>{formatRWF(fin.cashOut)}</span>
                </div>
              </div>
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground mt-4">
              Credit sales increase customer receivables but are not counted as cash until payment is received (SRS Â§7.4).
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Cash Movements</CardTitle>
            <CardDescription>Latest 20 entries in selected period</CardDescription>
          </CardHeader>
          <CardContent>
            {movements.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No movements.</p>
            ) : (
              <div className="divide-y">
                {movements.slice(0, 20).map((m) => (
                  <div key={m.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <p className="font-medium">{m.label}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(m.date)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={m.direction === "in" ? "secondary" : "destructive"}>
                        {m.direction === "in" ? "In" : "Out"}
                      </Badge>
                      <span className="font-semibold">
                        {m.direction === "in" ? "+" : "âˆ’"}
                        {formatRWF(m.amount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}