"use client"

import { useState } from "react"
import { Download } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DateRangeFilter } from "@/app/(dashboard)/finance/date-range-filter"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { useOperationsStore } from "@/lib/operations-store"
import { useFinanceStore } from "@/lib/finance-store"
import { computeFinancials } from "@/lib/finance-calc"
import { exportToCSV } from "@/lib/export-csv"
import { formatRWF } from "@/lib/format"

export default function FinancialReportPage() {
  return (
    <AuthGate permission="reports.view">
      <FinancialReportContent />
    </AuthGate>
  )
}

function FinancialReportContent() {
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

  function handleExport() {
    exportToCSV("financial-summary", [
      { metric: "Boutique Revenue", value: fin.boutiqueRevenue },
      { metric: "Farm Revenue", value: fin.farmRevenue },
      { metric: "Total Revenue", value: fin.totalRevenue },
      { metric: "Boutique COGS", value: fin.boutiqueCOGS },
      { metric: "Farm COGS", value: fin.farmCOGS },
      { metric: "Total COGS", value: fin.totalCOGS },
      { metric: "Gross Profit", value: fin.grossProfit },
      { metric: "Boutique Expenses", value: fin.boutiqueExpenses },
      { metric: "Farm Expenses", value: fin.farmExpenses },
      { metric: "Operating Expenses", value: fin.operatingExpenses },
      { metric: "Estimated Operating Profit", value: fin.operatingProfit },
      { metric: "Cash In", value: fin.cashIn },
      { metric: "Cash Out", value: fin.cashOut },
      { metric: "Net Cash Flow", value: fin.netCashFlow },
      { metric: "Customer Receivables", value: fin.receivables },
      { metric: "Supplier Payables", value: fin.payables },
    ])
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Financial Report" subtitle="Consolidated financial performance (FR-117 Â· FR-118)" />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <DateRangeFilter
            from={from}
            to={to}
            onFromChange={setFrom}
            onToChange={setTo}
            onClear={() => { setFrom(""); setTo("") }}
          />
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-1.5 h-3.5 w-3.5" /> Export CSV
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Total Revenue</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(fin.totalRevenue)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Gross Profit</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(fin.grossProfit)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Operating Profit</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(fin.operatingProfit)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Net Cash Flow</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(fin.netCashFlow)}</p>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Financial Summary</CardTitle>
            <CardDescription>SRS Â§7.1 â€“ Â§7.5 Â· Internal transfers excluded (BR-007)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <Row label="Boutique revenue" value={formatRWF(fin.boutiqueRevenue)} />
              <Row label="Farm revenue" value={formatRWF(fin.farmRevenue)} />
              <Row label="Total revenue" value={formatRWF(fin.totalRevenue)} bold />
              <div className="border-t my-2" />
              <Row label="Cost of goods sold" value={`(${formatRWF(fin.totalCOGS)})`} />
              <Row label="Gross profit" value={formatRWF(fin.grossProfit)} bold />
              <div className="border-t my-2" />
              <Row label="Operating expenses" value={`(${formatRWF(fin.operatingExpenses)})`} />
              <Row label="Estimated operating profit" value={formatRWF(fin.operatingProfit)} bold />
              <div className="border-t my-2" />
              <Row label="Customer receivables" value={formatRWF(fin.receivables)} />
              <Row label="Supplier payables" value={formatRWF(fin.payables)} />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex justify-between py-1 ${bold ? "font-semibold" : ""}`}>
      <span className={bold ? "" : "text-muted-foreground"}>{label}</span>
      <span>{value}</span>
    </div>
  )
}