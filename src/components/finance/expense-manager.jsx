"use client"

import { useState } from "react"
import { Wallet, Plus, History } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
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
import { useFinanceStore, EXPENSE_CATEGORIES } from "@/lib/finance-store"
import { useAuthStore } from "@/lib/store"
import { formatRWF, formatDate } from "@/lib/format"

export function ExpenseManager({ location, canViewHistory }) {
  const { expenses, addExpense } = useFinanceStore()
  const { user } = useAuthStore()

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    category: "Other",
    amount: "",
    description: "",
    date: "",
    paymentMethod: "cash",
  })
  const [error, setError] = useState("")

  const locationExpenses = expenses.filter((e) => e.location === location)
  const total = locationExpenses.reduce((s, e) => s + Number(e.amount || 0), 0)

  const byCategory = locationExpenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + Number(e.amount || 0)
    return acc
  }, {})

  function handleAdd() {
    setError("")
    try {
      const exp = addExpense({
        location,
        ...form,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Expense recorded", {
        description: `${formatRWF(exp.amount)} · ${exp.category}`,
      })
      setForm({ category: "Other", amount: "", description: "", date: "", paymentMethod: "cash" })
      setOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={() => { setError(""); setOpen(true) }}>
          <Plus className="mr-1.5 h-4 w-4" /> Record expense
        </Button>
      </div>

      {canViewHistory ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <p className="text-sm text-muted-foreground">Total Expenses</p>
              <p className="mt-2 text-2xl font-bold">{formatRWF(total)}</p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-muted-foreground">Entries</p>
              <p className="mt-2 text-2xl font-bold">{locationExpenses.length}</p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-muted-foreground">Top category</p>
              <p className="mt-2 text-lg font-bold truncate">
                {Object.keys(byCategory).length > 0
                  ? Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0][0]
                  : "—"}
              </p>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-4 w-4" /> {location === "BOUTIQUE" ? "Boutique" : "Farm"} Expense History
              </CardTitle>
              <CardDescription>
                FR-101 – FR-106 · BR-014 — location-tagged expenses stay distinguishable
              </CardDescription>
            </CardHeader>
            <CardContent>
              {locationExpenses.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No expenses recorded for this location.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Recorded by</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {locationExpenses.map((e) => (
                      <TableRow key={e.id}>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDate(e.date)}
                        </TableCell>
                        <TableCell className="text-xs">{e.category}</TableCell>
                        <TableCell>{e.description}</TableCell>
                        <TableCell>
                          <span className="text-xs capitalize">
                            {e.paymentMethod.replace("_", " ")}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatRWF(e.amount)}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {e.recordedBy}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-5 text-sm flex items-start gap-3">
            <Wallet className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Record-only access</p>
              <p className="text-muted-foreground">
                As a boutique employee, you can record boutique expenses. Expense history and totals are visible to the business owner only.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Record Expense Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record {location === "BOUTIQUE" ? "Boutique" : "Farm"} Expense</DialogTitle>
            <DialogDescription>FR-101 – FR-105 · BR-014</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Amount (RWF)</Label>
                <Input
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. Electricity bill — December"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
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
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              onClick={handleAdd}
              disabled={!form.amount || !form.description}
            >
              Record expense
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}