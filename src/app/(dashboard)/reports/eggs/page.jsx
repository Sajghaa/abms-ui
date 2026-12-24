"use client"

import { useState } from "react"
import { Egg, Download } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DateRangeFilter } from "@/app/(dashboard)/finance/date-range-filter"
import { useOperationsStore, getBatchBreakdown, getBatchRemaining } from "@/lib/operations-store"
import { withinRange } from "@/lib/finance-calc"
import { exportToCSV } from "@/lib/export-csv"
import { formatRWF, formatDate } from "@/lib/format"

export default function EggReportPage() {
  return (
    <AuthGate permission="reports.view">
      <EggReportContent />
    </AuthGate>
  )
}

function EggReportContent() {
  const { eggBatches, farmSales } = useOperationsStore()
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")

  const farmBatches = eggBatches.filter(
    (b) => b.source === "FARM" && withinRange(b.date, from, to)
  )
  const purchasedBatches = eggBatches.filter(
    (b) => b.source === "PURCHASED" && withinRange(b.date, from, to)
  )

  const produced = farmBatches.reduce((s, b) => s + b.quantity, 0)
  const transferred = farmBatches.reduce((s, b) => s + getBatchBreakdown(b).transferred, 0)
  const soldDirect = farmBatches.reduce((s, b) => s + getBatchBreakdown(b).soldDirect, 0)
  const damaged = farmBatches.reduce((s, b) => s + getBatchBreakdown(b).damaged, 0)
  const remaining = farmBatches.reduce((s, b) => s + getBatchRemaining(b), 0)

  const farmEggRevenue = farmSales
    .filter((s) => withinRange(s.date, from, to))
    .reduce((s, x) => s + x.total, 0)

  function handleExport() {
    exportToCSV(
      "egg-production-report",
      farmBatches.map((b) => {
        const br = getBatchBreakdown(b)
        return {
          reference: b.reference,
          date: b.date,
          hen_group: b.henGroupReference,
          produced: b.quantity,
          transferred: br.transferred,
          sold_direct: br.soldDirect,
          damaged: br.damaged,
          remaining: br.remaining,
          cost_per_tray: b.costPerTray,
        }
      })
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Egg Production Report" subtitle="Production, distribution, and valuation (FR-055 Â· BR-008 Â· BR-009)" />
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

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Produced</p>
            <p className="mt-1 text-xl font-bold">{produced} trays</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Transferred</p>
            <p className="mt-1 text-xl font-bold text-emerald-600">{transferred}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Sold Direct</p>
            <p className="mt-1 text-xl font-bold">{soldDirect}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Damaged</p>
            <p className="mt-1 text-xl font-bold text-destructive">{damaged}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Remaining</p>
            <p className="mt-1 text-xl font-bold">{remaining}</p>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Egg className="h-4 w-4" /> Farm-Produced Batches
            </CardTitle>
            <CardDescription>Direct farm egg revenue in period: {formatRWF(farmEggRevenue)}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Hen group</TableHead>
                  <TableHead className="text-right">Produced</TableHead>
                  <TableHead className="text-right">Transferred</TableHead>
                  <TableHead className="text-right">Sold direct</TableHead>
                  <TableHead className="text-right">Damaged</TableHead>
                  <TableHead className="text-right">Remaining</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {farmBatches.map((b) => {
                  const br = getBatchBreakdown(b)
                  return (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{b.reference}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(b.date)}</TableCell>
                      <TableCell className="text-xs">{b.henGroupReference}</TableCell>
                      <TableCell className="text-right font-semibold">{b.quantity}</TableCell>
                      <TableCell className="text-right">{br.transferred}</TableCell>
                      <TableCell className="text-right">{br.soldDirect}</TableCell>
                      <TableCell className="text-right text-destructive">{br.damaged}</TableCell>
                      <TableCell className="text-right">{br.remaining}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Purchased Egg Batches</CardTitle>
            <CardDescription>BR-008 â€” kept distinguishable from farm production</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead className="text-right">Trays</TableHead>
                  <TableHead className="text-right">Total Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {purchasedBatches.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-medium">{b.reference}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{formatDate(b.date)}</TableCell>
                    <TableCell>{b.supplierName}</TableCell>
                    <TableCell className="text-right">{b.quantity}</TableCell>
                    <TableCell className="text-right">{formatRWF(b.totalCost)}</TableCell>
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