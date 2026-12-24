"use client"

import { useState } from "react"
import { CreditCard, Truck, HandCoins } from "lucide-react"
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
import { useBoutiqueStore } from "@/lib/boutique-store"
import { useFinanceStore } from "@/lib/finance-store"
import { useAuthStore } from "@/lib/store"
import { formatRWF, formatDate } from "@/lib/format"

export default function DebtsPage() {
  return (
    <AuthGate permission="finance.debts">
      <DebtsContent />
    </AuthGate>
  )
}

function DebtsContent() {
  const { customers } = useBoutiqueStore()
  const { supplierPayables, recordSupplierPayment } = useFinanceStore()
  const { user } = useAuthStore()

  const [payable, setPayable] = useState(null)
  const [amount, setAmount] = useState("")
  const [method, setMethod] = useState("cash")
  const [error, setError] = useState("")

  const totalReceivables = customers.reduce((s, c) => s + Number(c.outstandingBalance || 0), 0)
  const totalPayables = supplierPayables.reduce(
    (s, p) => s + Math.max(Number(p.amount || 0) - Number(p.paidAmount || 0), 0),
    0
  )

  const debtors = customers.filter((c) => c.outstandingBalance > 0)

  function openPayment(p) {
    const remaining = p.amount - p.paidAmount
    setPayable(p)
    setAmount(String(remaining))
    setMethod("cash")
    setError("")
  }

  function handlePayment() {
    setError("")
    try {
      recordSupplierPayment({
        payableId: payable.id,
        amount: Number(amount),
        method,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Supplier payment recorded", {
        description: `${formatRWF(Number(amount))} â†’ ${payable.supplierName}`,
      })
      setPayable(null)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Debts"
        subtitle="Customer receivables and supplier payables"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Customer Receivables</p>
              <CreditCard className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatRWF(totalReceivables)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {debtors.length} customers with outstanding debt
            </p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Supplier Payables</p>
              <Truck className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatRWF(totalPayables)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {supplierPayables.length} payables on record
            </p>
          </Card>
          <Card className="p-5 bg-primary/5 border-primary/20">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Net Position</p>
              <HandCoins className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">
              {formatRWF(totalReceivables - totalPayables)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Receivables âˆ’ Payables</p>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Customer Receivables</CardTitle>
            <CardDescription>FR-115 Â· Â§7.4 â€” payments are recorded from the Customers page</CardDescription>
          </CardHeader>
          <CardContent>
            {debtors.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                All customers are settled.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead className="text-right">Total credit sales</TableHead>
                    <TableHead className="text-right">Outstanding</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {debtors.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{c.phone || "â€”"}</TableCell>
                      <TableCell className="text-right">{formatRWF(c.totalCreditSales)}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="destructive">{formatRWF(c.outstandingBalance)}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Supplier Payables</CardTitle>
            <CardDescription>FR-116 Â· record payments against outstanding supplier balances</CardDescription>
          </CardHeader>
          <CardContent>
            {supplierPayables.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No supplier payables recorded.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Due date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Remaining</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {supplierPayables.map((p) => {
                    const remaining = Math.max(p.amount - p.paidAmount, 0)
                    return (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.supplierName}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{p.description}</TableCell>
                        <TableCell className="text-xs">{p.dueDate || "â€”"}</TableCell>
                        <TableCell className="text-right">{formatRWF(p.amount)}</TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {formatRWF(p.paidAmount)}
                        </TableCell>
                        <TableCell className="text-right">
                          {remaining > 0 ? (
                            <Badge variant="secondary">{formatRWF(remaining)}</Badge>
                          ) : (
                            <Badge
                              variant="secondary"
                              className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                            >
                              Settled
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={remaining === 0}
                            onClick={() => openPayment(p)}
                          >
                            Record payment
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog open={!!payable} onOpenChange={(o) => !o && setPayable(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record supplier payment â€” {payable?.supplierName}</DialogTitle>
            <DialogDescription>
              Remaining: {formatRWF((payable?.amount || 0) - (payable?.paidAmount || 0))}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Amount (RWF)</Label>
              <Input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Payment method</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="mobile_money">Mobile Money</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayable(null)}>Cancel</Button>
            <Button onClick={handlePayment} disabled={!amount}>Record payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}