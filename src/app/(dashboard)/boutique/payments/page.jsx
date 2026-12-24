"use client"

import { useState } from "react"
import { CreditCard, Plus, Banknote, Smartphone } from "lucide-react"
import { toast } from "sonner"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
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
import { formatRWF, formatDate } from "@/lib/format"

export default function PaymentsPage() {
  return (
    <AuthGate permission="boutique.payments">
      <PaymentsContent />
    </AuthGate>
  )
}

function PaymentsContent() {
  const { payments, sales, customers, recordCustomerPayment } = useBoutiqueStore()
  const { user } = useAuthStore()

  const [open, setOpen] = useState(false)
  const [customerId, setCustomerId] = useState("")
  const [amount, setAmount] = useState("")
  const [method, setMethod] = useState("cash")
  const [error, setError] = useState("")

  const salesCash = sales.reduce((s, x) => s + Number(x.cash || 0), 0)
  const salesMomo = sales.reduce((s, x) => s + Number(x.mobileMoney || 0), 0)
  const debtPaymentsTotal = payments.reduce((s, p) => s + Number(p.amount || 0), 0)
  const totalCollected = salesCash + salesMomo + debtPaymentsTotal
  const totalCredit = sales.reduce((s, x) => s + Number(x.credit || 0), 0)

  const customersWithDebt = customers.filter((c) => c.outstandingBalance > 0)

  function handleRecordPayment() {
    setError("")
    try {
      const payment = recordCustomerPayment({
        customerId,
        amount: Number(amount),
        method,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Customer payment recorded", {
        description: `${payment.reference} Â· ${formatRWF(payment.amount)}`,
      })
      setCustomerId("")
      setAmount("")
      setMethod("cash")
      setOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Payments"
        subtitle="Sale payments, customer debt payments, and payment method summary"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:grid-cols-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Total Cash Collected</p>
              <Banknote className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">
              {formatRWF(
                salesCash +
                  payments
                    .filter((p) => p.method === "cash")
                    .reduce((s, p) => s + p.amount, 0)
              )}
            </p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Total Mobile Money</p>
              <Smartphone className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">
              {formatRWF(
                salesMomo +
                  payments
                    .filter((p) => p.method === "mobile_money")
                    .reduce((s, p) => s + p.amount, 0)
              )}
            </p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Total Collected</p>
              <CreditCard className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatRWF(totalCollected)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Credit Issued</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(totalCredit)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {customersWithDebt.length} customers with balance
            </p>
          </Card>
        </div>

        <div className="flex justify-end">
          <Button onClick={() => { setError(""); setOpen(true) }} disabled={customersWithDebt.length === 0}>
            <Plus className="mr-1.5 h-4 w-4" /> Record Customer Payment
          </Button>
        </div>

        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All Payments</TabsTrigger>
            <TabsTrigger value="sales">Sale Payments</TabsTrigger>
            <TabsTrigger value="debt">Customer Debt Payments ({payments.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Unified Payment Ledger</CardTitle>
                <CardDescription>FR-025 â€“ FR-029 Â· includes mixed sale payments and debt settlements</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Method / Split</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Recorded by</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.reference}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDate(p.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">Debt payment</Badge>
                        </TableCell>
                        <TableCell>{p.customerName}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize text-[10px]">
                            {p.method.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatRWF(p.amount)}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {p.recordedBy}
                        </TableCell>
                      </TableRow>
                    ))}
                    {sales
                      .filter((s) => s.cash > 0 || s.mobileMoney > 0)
                      .map((s) => (
                        <TableRow key={`sale-pay-${s.id}`}>
                          <TableCell className="font-medium">{s.reference}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {formatDate(s.createdAt)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">Sale payment</Badge>
                          </TableCell>
                          <TableCell>{s.customerName}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {s.cash > 0 && (
                                <Badge variant="secondary" className="text-[10px]">
                                  Cash {formatRWF(s.cash)}
                                </Badge>
                              )}
                              {s.mobileMoney > 0 && (
                                <Badge variant="secondary" className="text-[10px]">
                                  MoMo {formatRWF(s.mobileMoney)}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-semibold">
                            {formatRWF(Number(s.cash || 0) + Number(s.mobileMoney || 0))}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {s.recordedBy}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sales" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Sale Payment Breakdown</CardTitle>
                <CardDescription>
                  FR-025 Â· FR-026 Â· FR-028 Â· mixed payments split across Cash, Mobile Money, and Credit
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead className="text-right">Cash</TableHead>
                      <TableHead className="text-right">Mobile Money</TableHead>
                      <TableHead className="text-right">Credit</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sales.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{s.reference}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDate(s.createdAt)}
                        </TableCell>
                        <TableCell>{s.customerName}</TableCell>
                        <TableCell className="text-right">{formatRWF(s.cash)}</TableCell>
                        <TableCell className="text-right">{formatRWF(s.mobileMoney)}</TableCell>
                        <TableCell className="text-right">
                          {s.credit > 0 ? (
                            <Badge variant="destructive">{formatRWF(s.credit)}</Badge>
                          ) : (
                            "â€”"
                          )}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatRWF(s.total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="debt" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Customer Debt Payments</CardTitle>
                <CardDescription>FR-037 Â· FR-038 Â· BR-006 â€” payments reduce outstanding customer balances</CardDescription>
              </CardHeader>
              <CardContent>
                {payments.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No customer debt payments recorded yet. Use &ldquo;Record Customer Payment&rdquo; above.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reference</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Recorded by</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="font-medium">{p.reference}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {formatDate(p.createdAt)}
                          </TableCell>
                          <TableCell>{p.customerName}</TableCell>
                          <TableCell className="capitalize text-xs">
                            {p.method.replace("_", " ")}
                          </TableCell>
                          <TableCell className="text-right font-semibold">
                            {formatRWF(p.amount)}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {p.recordedBy}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Customer Payment</DialogTitle>
            <DialogDescription>FR-037 Â· BR-006 â€” reduces outstanding debt</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Customer</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger><SelectValue placeholder="Select customer with debt" /></SelectTrigger>
                <SelectContent>
                  {customersWithDebt.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} â€” owes {formatRWF(c.outstandingBalance)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Amount (RWF)</Label>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Method</Label>
                <Select value={method} onValueChange={setMethod}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="mobile_money">Mobile Money</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleRecordPayment} disabled={!customerId || !amount}>
              Record payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}