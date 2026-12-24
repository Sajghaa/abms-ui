// src/app/(dashboard)/finance/pnl/page.jsx
"use client"

import { useState } from "react"
import { Info } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { DateRangeFilter } from "@/app/(dashboard)/finance/date-range-filter"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { useOperationsStore } from "@/lib/operations-store"
import { useFinanceStore } from "@/lib/finance-store"
import { computeFinancials } from "@/lib/finance-calc"
import { formatRWF } from "@/lib/format"

export default function ProfitLossPage() {
  return (
    <AuthGate permission="finance.pnl">
      <PnLContent />
    </AuthGate>
  )
}

function PnLContent() {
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

  // Consolidated expense breakdown by category and location (FR-107)
  const categoryMap = {}
  for (const e of fin.fExpenses) {
    if (!categoryMap[e.category]) categoryMap[e.category] = { category: e.category, boutique: 0, farm: 0 }
    if (e.location === "BOUTIQUE") categoryMap[e.category].boutique += Number(e.amount || 0)
    else categoryMap[e.category].farm += Number(e.amount || 0)
  }
  const categoryRows = Object.values(categoryMap).sort(
    (a, b) => b.boutique + b.farm - (a.boutique + a.farm)
  )

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Profit & Loss"
        subtitle="Estimated operating profit â€” external revenue minus costs"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Info className="h-4 w-4" /> SRS Â§7.1 â€“ Â§7.3
          </div>
          <DateRangeFilter
            from={from}
            to={to}
            onFromChange={setFrom}
            onToChange={setTo}
            onClear={() => { setFrom(""); setTo("") }}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Total Revenue</p>
            <p className="mt-1 text-lg font-bold">{formatRWF(fin.totalRevenue)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">COGS</p>
            <p className="mt-1 text-lg font-bold">{formatRWF(fin.totalCOGS)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Gross Profit</p>
            <p className="mt-1 text-lg font-bold">{formatRWF(fin.grossProfit)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Operating Expenses</p>
            <p className="mt-1 text-lg font-bold">{formatRWF(fin.operatingExpenses)}</p>
          </Card>
          <Card className="p-4 bg-primary/5 border-primary/20">
            <p className="text-xs text-muted-foreground">Estimated Operating Profit</p>
            <p className="mt-1 text-lg font-bold">{formatRWF(fin.operatingProfit)}</p>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Profit & Loss Statement</CardTitle>
            <CardDescription>FR-111 â€“ FR-113 Â· FR-117</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between py-1.5 font-semibold">
                <span>Revenue</span>
                <span>{formatRWF(fin.totalRevenue)}</span>
              </div>
              <div className="flex justify-between py-1 pl-4 text-muted-foreground">
                <span>Boutique sales</span>
                <span>{formatRWF(fin.boutiqueRevenue)}</span>
              </div>
              <div className="flex justify-between py-1 pl-4 text-muted-foreground">
                <span>Farm direct sales</span>
                <span>{formatRWF(fin.farmRevenue)}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between py-1.5 font-semibold">
                <span>Less: Cost of Goods Sold</span>
                <span>({formatRWF(fin.totalCOGS)})</span>
              </div>
              <div className="flex justify-between py-1 pl-4 text-muted-foreground">
                <span>Boutique COGS</span>
                <span>({formatRWF(fin.boutiqueCOGS)})</span>
              </div>
              <div className="flex justify-between py-1 pl-4 text-muted-foreground">
                <span>Farm COGS</span>
                <span>({formatRWF(fin.farmCOGS)})</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between py-1.5 font-semibold">
                <span>Gross Profit</span>
                <span>{formatRWF(fin.grossProfit)}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between py-1.5 font-semibold">
                <span>Less: Operating Expenses</span>
                <span>({formatRWF(fin.operatingExpenses)})</span>
              </div>
              <div className="flex justify-between py-1 pl-4 text-muted-foreground">
                <span>Boutique expenses</span>
                <span>({formatRWF(fin.boutiqueExpenses)})</span>
              </div>
              <div className="flex justify-between py-1 pl-4 text-muted-foreground">
                <span>Farm expenses</span>
                <span>({formatRWF(fin.farmExpenses)})</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between py-2 text-base font-bold">
                <span>Estimated Operating Profit</span>
                <span>{formatRWF(fin.operatingProfit)}</span>
              </div>
            </div>

            <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground mt-4">
              <strong>Valuation note (SRS Â§7):</strong> Farm-produced eggs and livestock use an estimated cost basis (cost per tray, feed and health costs). Production cost is distinct from sales revenue and internal transfers; detailed accounting treatment can be configured in Settings (P5).
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Consolidated Expenses by Category</CardTitle>
            <CardDescription>FR-106 Â· FR-107 Â· BR-014 Â· BR-015</CardDescription>
          </CardHeader>
          <CardContent>
            {categoryRows.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No expenses in selected period.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Boutique</TableHead>
                    <TableHead className="text-right">Farm</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categoryRows.map((row) => (
                    <TableRow key={row.category}>
                      <TableCell>{row.category}</TableCell>
                      <TableCell className="text-right">{formatRWF(row.boutique)}</TableCell>
                      <TableCell className="text-right">{formatRWF(row.farm)}</TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatRWF(row.boutique + row.farm)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-bold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">{formatRWF(fin.boutiqueExpenses)}</TableCell>
                    <TableCell className="text-right">{formatRWF(fin.farmExpenses)}</TableCell>
                    <TableCell className="text-right">{formatRWF(fin.operatingExpenses)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}