// src/app/(dashboard)/farm/sales/page.jsx
"use client"

import { useState } from "react"
import { Receipt, Plus } from "lucide-react"
import { toast } from "sonner"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useOperationsStore, getBatchRemaining } from "@/lib/operations-store"
import { useAuthStore } from "@/lib/store"
import { formatRWF, formatDate } from "@/lib/format"

export default function FarmSalesPage() {
  return (
    <AuthGate permission="farm.sales">
      <FarmSalesContent />
    </AuthGate>
  )
}

function FarmSalesContent() {
  const { farmSales, eggBatches, distributeEggBatch } = useOperationsStore()
  const { user } = useAuthStore()

  const [saleOpen, setSaleOpen] = useState(false)
  const [form, setForm] = useState({
    eggBatchId: "",
    quantity: "",
    unitPrice: "4500",
    customerName: "",
    paymentMethod: "cash",
  })
  const [error, setError] = useState("")

  const availableBatches = eggBatches.filter(
    (b) => b.source === "FARM" && getBatchRemaining(b) > 0
  )

  const totalFarmRevenue = farmSales.reduce((s, x) => s + x.total, 0)

  function handleSale() {
    setError("")
    try {
      const result = distributeEggBatch({
        eggBatchId: form.eggBatchId,
        type: "farm_sale",
        quantity: form.quantity,
        unitPrice: form.unitPrice,
        customerName: form.customerName,
        paymentMethod: form.paymentMethod,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Farm sale recorded", {
        description: `${result.sale.reference} Â· ${formatRWF(result.sale.total)}`,
      })
      setForm({ eggBatchId: "", quantity: "", unitPrice: "4500", customerName: "", paymentMethod: "cash" })
      setSaleOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Farm Sales"
        subtitle="Direct farm product sales â€” counted as farm revenue"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Total Farm Sales</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(totalFarmRevenue)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Sales Count</p>
            <p className="mt-2 text-2xl font-bold">{farmSales.length}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Available Batches</p>
            <p className="mt-2 text-2xl font-bold">{availableBatches.length}</p>
          </Card>
        </div>

        <div className="flex justify-end">
          <Button onClick={() => { setError(""); setSaleOpen(true) }} disabled={availableBatches.length === 0}>
            <Plus className="mr-1.5 h-4 w-4" /> Record Farm Sale
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-4 w-4" /> Direct Farm Sales
            </CardTitle>
            <CardDescription>
              FR-052 Â· FR-109 â€” counted as farm revenue, not boutique revenue
            </CardDescription>
          </CardHeader>
          <CardContent>
            {farmSales.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No farm sales yet.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Recorded by</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {farmSales.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.reference}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(s.date)}
                      </TableCell>
                      <TableCell className="text-xs">{s.eggBatchReference}</TableCell>
                      <TableCell>{s.customerName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] capitalize">
                          {s.paymentMethod.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {s.quantity} trays
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatRWF(s.total)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {s.recordedBy}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog open={saleOpen} onOpenChange={setSaleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Direct Farm Sale</DialogTitle>
            <DialogDescription>FR-052 Â· selects a batch with remaining quantity</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Egg batch</Label>
              <Select value={form.eggBatchId} onValueChange={(v) => setForm({ ...form, eggBatchId: v })}>
                <SelectTrigger><SelectValue placeholder="Select batch" /></SelectTrigger>
                <SelectContent>
                  {availableBatches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.reference} Â· {getBatchRemaining(b)} tray(s) remaining
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Quantity (trays)</Label>
                <Input
                  type="number"
                  step="0.5"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Unit price (RWF)</Label>
                <Input
                  type="number"
                  value={form.unitPrice}
                  onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Customer</Label>
                <Input
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Walk-in"
                />
              </div>
              <div className="space-y-2">
                <Label>Payment method</Label>
                <Select
                  value={form.paymentMethod}
                  onValueChange={(v) => setForm({ ...form, paymentMethod: v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="mobile_money">Mobile Money</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {form.quantity && form.unitPrice && (
              <div className="rounded-lg bg-muted/50 p-3 text-sm flex justify-between">
                <span className="text-muted-foreground">Total revenue</span>
                <span className="font-bold">
                  {formatRWF(Number(form.quantity) * Number(form.unitPrice))}
                </span>
              </div>
            )}
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaleOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSale}
              disabled={!form.eggBatchId || !form.quantity || !form.unitPrice}
            >
              Record sale
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}