"use client"

import { Download, AlertTriangle } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { exportToCSV } from "@/lib/export-csv"
import { formatRWF } from "@/lib/format"

export default function InventoryReportPage() {
  return (
    <AuthGate permission="reports.view">
      <InventoryReportContent />
    </AuthGate>
  )
}

function InventoryReportContent() {
  const { products, stockMovements } = useBoutiqueStore()

  const stockValue = products.reduce((s, p) => s + p.stock * p.buyPrice, 0)
  const retailValue = products.reduce((s, p) => s + p.stock * p.sellPrice, 0)
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel)
  const outOfStock = products.filter((p) => p.stock === 0)

  function handleExport() {
    exportToCSV(
      "inventory-report",
      products.map((p) => ({
        name: p.name,
        category: p.category,
        unit: p.unit,
        stock: p.stock,
        buy_price: p.buyPrice,
        sell_price: p.sellPrice,
        stock_cost_value: p.stock * p.buyPrice,
        reorder_level: p.reorderLevel,
      }))
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Inventory Report" subtitle="Stock valuation, low-stock, and movement history" />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-1.5 h-3.5 w-3.5" /> Export CSV
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Stock Cost Value</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(stockValue)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Retail Potential Value</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(retailValue)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Low Stock Items</p>
            <p className="mt-2 text-2xl font-bold text-amber-600">{lowStock.length}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Out of Stock</p>
            <p className="mt-2 text-2xl font-bold text-destructive">{outOfStock.length}</p>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Stock Valuation</CardTitle>
            <CardDescription>FR-013 Â· FR-018 Â· FR-019</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right">Cost / unit</TableHead>
                  <TableHead className="text-right">Stock value</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{p.category}</TableCell>
                    <TableCell className="text-right">{p.stock} {p.unit}</TableCell>
                    <TableCell className="text-right">{formatRWF(p.buyPrice)}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatRWF(p.stock * p.buyPrice)}
                    </TableCell>
                    <TableCell>
                      {p.stock === 0 ? (
                        <Badge variant="destructive">Out</Badge>
                      ) : p.stock <= p.reorderLevel ? (
                        <Badge variant="secondary" className="bg-amber-500/15 text-amber-700 dark:text-amber-400">Low</Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">OK</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Stock Movements</CardTitle>
            <CardDescription>Latest 15 movements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {stockMovements.slice(0, 15).map((m) => (
                <div key={m.id} className="flex justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-medium">{m.productName}</p>
                    <p className="text-xs text-muted-foreground">{m.reason} Â· {m.recordedBy}</p>
                  </div>
                  <span className={m.quantity >= 0 ? "text-emerald-600 font-semibold" : "text-destructive font-semibold"}>
                    {m.quantity >= 0 ? "+" : ""}{m.quantity}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}