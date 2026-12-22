// src/app/(dashboard)/boutique/sales/page.jsx
"use client"

import { useState } from "react"
import { Plus, Search } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SaleForm } from "@/components/boutique/sale-form"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { formatRWF, formatDate } from "@/lib/format"

export default function SalesPage() {
  return (
    <AuthGate permission="boutique.sales">
      <SalesContent />
    </AuthGate>
  )
}

function SalesContent() {
  const { sales } = useBoutiqueStore()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [query, setQuery] = useState("")

  const filtered = sales.filter((s) => {
    if (!query) return true
    const q = query.toLowerCase()
    return (
      s.reference.toLowerCase().includes(q) ||
      s.customerName.toLowerCase().includes(q) ||
      s.recordedBy.toLowerCase().includes(q)
    )
  })

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Boutique Sales"
        subtitle="Record sales, mixed payments, and customer credit"
      />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search reference, customer, user..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={() => setSheetOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> New Sale
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sales History</CardTitle>
            <CardDescription>
              {filtered.length} sale{filtered.length !== 1 ? "s" : ""} · Total{" "}
              {formatRWF(filtered.reduce((s, x) => s + x.total, 0))}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Recorded by</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-medium">{sale.reference}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {formatDate(sale.createdAt)}
                    </TableCell>
                    <TableCell>{sale.customerName}</TableCell>
                    <TableCell>
                      {sale.items.length} item{sale.items.length !== 1 ? "s" : ""}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {sale.cash > 0 && (
                          <Badge variant="secondary">Cash {formatRWF(sale.cash)}</Badge>
                        )}
                        {sale.mobileMoney > 0 && (
                          <Badge variant="secondary">MoMo {formatRWF(sale.mobileMoney)}</Badge>
                        )}
                        {sale.credit > 0 && (
                          <Badge variant="destructive">Credit {formatRWF(sale.credit)}</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatRWF(sale.total)}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {sale.recordedBy}
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                      No sales found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Record New Sale</SheetTitle>
            <SheetDescription>
              Add products, choose a customer, split payment (FR-021 – FR-032)
            </SheetDescription>
          </SheetHeader>
          <div className="mt-6">
            <SaleForm
              onSuccess={() => setSheetOpen(false)}
              onCancel={() => setSheetOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}