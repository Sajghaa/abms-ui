"use client"

import { useState } from "react"
import { Download } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DateRangeFilter } from "@/app/(dashboard)/finance/date-range-filter"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { useOperationsStore } from "@/lib/operations-store"
import { withinRange } from "@/lib/finance-calc"
import { exportToCSV } from "@/lib/export-csv"
import { formatRWF, formatDate } from "@/lib/format"

export default function SalesReportPage() {
  return (
    <AuthGate permission="reports.view">
      <SalesReportContent />
    </AuthGate>
  )
}

function SalesReportContent() {
  const { sales } = useBoutiqueStore()
  const { farmSales } = useOperationsStore()
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")

  const fSales = sales.filter((s) => withinRange(s.createdAt, from, to))
  const fFarmSales = farmSales.filter((s) => withinRange(s.date, from, to))
  const boutiqueTotal = fSales.reduce((s, x) => s + x.total, 0)
  const farmTotal = fFarmSales.reduce((s, x) => s + x.total, 0)

  const productTotals = {}
  fSales.forEach((s) => {
    s.items.forEach((i) => {
      if (!productTotals[i.name]) productTotals[i.name] = { name: i.name, qty: 0, revenue: 0 }
      productTotals[i.name].qty += Number(i.quantity)
      productTotals[i.name].revenue += Number(i.subtotal)
    })
  })
  const topProducts = Object.values(productTotals).sort((a, b) => b.revenue - a.revenue)

  function handleExport() {
    exportToCSV("sales-report", [
      ...fSales.map((s) => ({
        type: "Boutique",
        reference: s.reference,
        date: s.createdAt,
        customer: s.customerName,
        total: s.total,
        cash: s.cash,
        mobile_money: s.mobileMoney,
        credit: s.credit,
        recorded_by: s.recordedBy,
      })),
      ...fFarmSales.map((s) => ({
        type: "Farm",
        reference: s.reference,
        date: s.date,
        customer: s.customerName,
        total: s.total,
        cash: s.paymentMethod === "cash" ? s.total : 0,
        mobile_money: s.paymentMethod === "mobile_money" ? s.total : 0,
        credit: 0,
        recorded_by: s.recordedBy,
      })),
    ])
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Sales Report" subtitle="Boutique and farm sales by period" />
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

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Total Sales Revenue</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(boutiqueTotal + farmTotal)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Boutique Sales</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(boutiqueTotal)}</p>
            <p className="text-xs text-muted-foreground">{fSales.length} transactions</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Direct Farm Sales</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(farmTotal)}</p>
            <p className="text-xs text-muted-foreground">{fFarmSales.length} transactions</p>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Top Products by Revenue</CardTitle>
            <CardDescription>Boutique sales in selected period</CardDescription>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No product sales in period.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Quantity sold</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts.map((p) => (
                    <TableRow key={p.name}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-right">{p.qty}</TableCell>
                      <TableCell className="text-right font-semibold">{formatRWF(p.revenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Boutique Sales Detail</CardTitle>
            <CardDescription>FR-030 Â· FR-031 Â· FR-118</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Credit portion</TableHead>
                  <TableHead>Recorded by</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fSales.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.reference}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{formatDate(s.createdAt)}</TableCell>
                    <TableCell>{s.customerName}</TableCell>
                    <TableCell className="text-right font-semibold">{formatRWF(s.total)}</TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {s.credit > 0 ? formatRWF(s.credit) : "â€”"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{s.recordedBy}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}