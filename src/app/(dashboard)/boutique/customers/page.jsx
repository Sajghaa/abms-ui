// src/app/(dashboard)/boutique/customers/page.jsx
"use client"

import { useState } from "react"
import { Users, Plus, Search } from "lucide-react"
import { toast } from "sonner"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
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
import { useAuthStore } from "@/lib/store"
import { formatRWF } from "@/lib/format"

export default function CustomersPage() {
  return (
    <AuthGate permission="boutique.customers">
      <CustomersContent />
    </AuthGate>
  )
}

function CustomersContent() {
  const { customers, addCustomer, recordCustomerPayment } = useBoutiqueStore()
  const { user } = useAuthStore()
  const [query, setQuery] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [newPhone, setNewPhone] = useState("")

  const [paymentCustomer, setPaymentCustomer] = useState(null)
  const [payAmount, setPayAmount] = useState("")
  const [payMethod, setPayMethod] = useState("cash")
  const [payError, setPayError] = useState("")

  const filtered = customers.filter((c) => {
    if (!query) return true
    const q = query.toLowerCase()
    return c.name.toLowerCase().includes(q) || (c.phone || "").toLowerCase().includes(q)
  })

  const totalReceivables = customers.reduce((s, c) => s + c.outstandingBalance, 0)

  function handleAddCustomer() {
    if (!newName.trim()) return
    addCustomer({ name: newName.trim(), phone: newPhone.trim() })
    toast.success("Customer added", { description: newName.trim() })
    setNewName("")
    setNewPhone("")
    setAddOpen(false)
  }

  function openPayment(customer) {
    setPaymentCustomer(customer)
    setPayAmount("")
    setPayMethod("cash")
    setPayError("")
  }

  function handleRecordPayment() {
    setPayError("")
    try {
      recordCustomerPayment({
        customerId: paymentCustomer.id,
        amount: Number(payAmount),
        method: payMethod,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Payment recorded", {
        description: `${formatRWF(Number(payAmount))} from ${paymentCustomer.name}`,
      })
      setPaymentCustomer(null)
    } catch (err) {
      setPayError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Customers"
        subtitle="Customer records, purchase history, and debt tracking"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Total Customers</p>
            <p className="mt-2 text-2xl font-bold">{customers.length}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">With Outstanding Debt</p>
            <p className="mt-2 text-2xl font-bold">
              {customers.filter((c) => c.outstandingBalance > 0).length}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Total Receivables</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(totalReceivables)}</p>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search name or phone..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> Add Customer
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4" /> Customer List
            </CardTitle>
            <CardDescription>FR-033 â€“ FR-038 Â· BR-005 Â· BR-006</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead className="text-right">Total Credit Sales</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="text-muted-foreground">{c.phone || "â€”"}</TableCell>
                    <TableCell className="text-right">
                      {formatRWF(c.totalCreditSales)}
                    </TableCell>
                    <TableCell className="text-right">
                      {c.outstandingBalance > 0 ? (
                        <Badge variant="destructive">
                          {formatRWF(c.outstandingBalance)}
                        </Badge>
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
                        disabled={c.outstandingBalance === 0}
                        onClick={() => openPayment(c)}
                      >
                        Record payment
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No customers found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>

      {/* Add customer dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Customer</DialogTitle>
            <DialogDescription>FR-033 Â· FR-034</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Mukamana Grace"
              />
            </div>
            <div className="space-y-2">
              <Label>Phone (optional)</Label>
              <Input
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+250 788 ..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCustomer} disabled={!newName.trim()}>
              Add customer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record payment dialog */}
      <Dialog
        open={!!paymentCustomer}
        onOpenChange={(o) => !o && setPaymentCustomer(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record payment â€” {paymentCustomer?.name}</DialogTitle>
            <DialogDescription>
              Outstanding: {formatRWF(paymentCustomer?.outstandingBalance || 0)} (BR-006)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input
                type="number"
                min="1"
                max={paymentCustomer?.outstandingBalance}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder="e.g. 5000"
              />
            </div>
            <div className="space-y-2">
              <Label>Method</Label>
              <Select value={payMethod} onValueChange={setPayMethod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="mobile_money">Mobile Money</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {payError && <p className="text-sm text-destructive">{payError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPaymentCustomer(null)}>
              Cancel
            </Button>
            <Button onClick={handleRecordPayment} disabled={!payAmount}>
              Record payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}