"use client"

import { useState } from "react"
import { TrendingUp, Store, Sprout, Info } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { DateRangeFilter } from "@/app/(dashboard)/finance/date-range-filter"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { Bar, BarChart, XAxis, CartesianGrid, YAxis } from "recharts"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { useOperationsStore } from "@/lib/operations-store"
import { useFinanceStore } from "@/lib/finance-store"
import { computeFinancials, buildMonthlySeries } from "@/lib/finance-calc"
import { formatRWF } from "@/lib/format"

const revenueConfig = {
  boutique: { label: "Boutique", color: "var(--chart-1)" },
  farm: { label: "Farm", color: "var(--chart-2)" },
}

export default function RevenuePage() {
  return (
    <AuthGate permission="finance.revenue">
      <RevenueContent />
    </AuthGate>
  )
}

function RevenueContent() {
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

  const series = buildMonthlySeries(fin.fSales, fin.fFarmSales)

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Revenue"
        subtitle="External sales only â€” internal transfers excluded (BR-007)"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Info className="h-4 w-4" />
            Date filter applies to all revenue figures on this page (FR-118 Â· FR-127)
          </div>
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
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatRWF(fin.totalRevenue)}</p>
            <p className="text-xs text-muted-foreground mt-1">SRS Â§7.1</p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Boutique Revenue</p>
              <Store className="h-4 w-4 text-[var(--chart-1)]" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatRWF(fin.boutiqueRevenue)}</p>
            <p className="text-xs text-muted-foreground mt-1">{fin.fSales.length} sales</p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Farm Revenue</p>
              <Sprout className="h-4 w-4 text-[var(--chart-2)]" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatRWF(fin.farmRevenue)}</p>
            <p className="text-xs text-muted-foreground mt-1">{fin.fFarmSales.length} direct sales</p>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue by Location (RWF)</CardTitle>
            <CardDescription>Boutique vs Farm external sales</CardDescription>
          </CardHeader>
          <CardContent>
            {series.length === 0 ? (
              <div className="h-[260px] flex items-center justify-center text-sm text-muted-foreground">
                No revenue in selected period.
              </div>
            ) : (
              <ChartContainer config={revenueConfig} className="h-[260px] w-full">
                <BarChart data={series}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `${v / 1000}K`} />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent indicator="dot" formatter={(v) => formatRWF(v)} />
                    }
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar dataKey="boutique" fill="var(--color-boutique)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="farm" fill="var(--color-farm)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue Breakdown</CardTitle>
            <CardDescription>FR-108 Â· FR-109 Â· FR-110 Â· FR-114</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-2 border-b">
                <span>Boutique external sales</span>
                <span className="font-medium">{formatRWF(fin.boutiqueRevenue)}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span>Direct farm sales</span>
                <span className="font-medium">{formatRWF(fin.farmRevenue)}</span>
              </div>
              <div className="flex justify-between py-2 text-base font-bold">
                <span>Total revenue</span>
                <span>{formatRWF(fin.totalRevenue)}</span>
              </div>
              <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground mt-2">
                Internal egg and feed transfers (farm â†” boutique) are recorded as inventory movements and excluded from revenue (BR-007).
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}