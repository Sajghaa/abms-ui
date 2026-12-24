"use client"

import { useState } from "react"
import { Truck, Plus, Search, Package } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { PurchaseForm } from "@/components/boutique/purchase-form"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { formatRWF, formatDate } from "@/lib/format"

const STATUS_STYLES = {
  Paid: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  "Partially Paid": "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  Unpaid: "bg-destructive/15 text-destructive",
}

export default function PurchasesPage() {
  return (
    <AuthGate permission="boutique.purchases">
      <PurchasesContent />
    </AuthGate>
  )
}

function PurchasesContent() {
  const { purchases, suppliers } = useBoutiqueStore()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [supplierFilter, setSupplierFilter] = useState("ALL")

  const filtered = purchases.filter((p) => {
    if (supplierFilter !== "ALL" && p.supplierName !== supplierFilter) return false
    if (!query) return true
    const q = query.toLowerCase()
    return (
      p.reference.toLowerCase().includes(q) ||
      p.supplierName.toLowerCase().includes(q) ||
      p.recordedBy.toLowerCase().includes(q) ||
      p.items.some((i) => i.name.toLowerCase().includes(q))
    )
  })

  const totalPurchases = filtered.reduce((s, p) => s + p.total, 0)
  const totalOutstanding = filtered.reduce((s, p) => s + p.balance, 0)
  const totalPaid = filtered.reduce((s, p) => s + p.paidAmount, 0)

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Boutique Purchases"
        subtitle="Record supplier purchases and update inventory"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:grid-cols-4">
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Purchases</p>
            <p className="mt-2 text-2xl font-bold">{filtered.length}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Total Value</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(totalPurchases)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Paid</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {formatRWF(totalPaid)}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Outstanding Balance</p>
            <p className="mt-2 text-2xl font-bold text-destructive">
              {formatRWF(totalOutstanding)}
            </p>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search ref, supplier, product..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="h-9 rounded-md border bg-background px-3 text-sm"
            >
              <option value="ALL">All suppliers</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <Button onClick={() => setSheetOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> New Purchase
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-4 w-4" /> Purchase History
            </CardTitle>
            <CardDescription>
              FR-041 â€“ FR-045 Â· receiving a purchase increases product stock automatically
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Recorded by</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.reference}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(p.date)}
                    </TableCell>
                    <TableCell>{p.supplierName}</TableCell>
                    <TableCell>
                      <div className="text-xs space-y-0.5">
                        {p.items.map((i, idx) => (
                          <p key={idx} className="text-muted-foreground">
                            <Package className="inline h-3 w-3 mr-1" />
                            {i.quantity} Ã— {i.name}
                          </p>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatRWF(p.total)}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatRWF(p.paidAmount)}
                    </TableCell>
                    <TableCell className="text-right">
                      {p.balance > 0 ? (
                        <span className="font-semibold text-destructive">
                          {formatRWF(p.balance)}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Settled</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={STATUS_STYLES[p.status] || ""}>
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {p.recordedBy}
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                      No purchases found.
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
            <SheetTitle>Record New Purchase</SheetTitle>
            <SheetDescription>
              FR-041 â€“ FR-044 Â· stock increases on save; unpaid balance becomes supplier payable
            </SheetDescription>
          </SheetHeader>
          <div className="mt-6">
            <PurchaseForm
              onSuccess={() => setSheetOpen(false)}
              onCancel={() => setSheetOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}