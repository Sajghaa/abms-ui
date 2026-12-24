"use client"

import { useState } from "react"
import { Truck, Plus, Search, Phone, Mail } from "lucide-react"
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
import { can } from "@/lib/permissions"
import { formatRWF } from "@/lib/format"

const CATEGORIES = ["Animal Feed", "Eggs & Poultry", "Veterinary Supplies", "Groceries", "General"]

export default function SuppliersPage() {
  return (
    <AuthGate permission="boutique.suppliers">
      <SuppliersContent />
    </AuthGate>
  )
}

function SuppliersContent() {
  const { suppliers, purchases, addSupplier } = useBoutiqueStore()
  const { supplierPayables } = useFinanceStore()
  const { user } = useAuthStore()
  const canSeeDebts = can(user?.role, "finance.debts")

  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: "",
    contactPerson: "",
    phone: "",
    email: "",
    category: "General",
    address: "",
  })
  const [error, setError] = useState("")

  function supplierBalance(supplierName) {
    return supplierPayables
      .filter((p) => p.supplierName === supplierName)
      .reduce((s, p) => s + Math.max(p.amount - p.paidAmount, 0), 0)
  }

  function supplierPurchases(supplierName) {
    const list = purchases.filter((p) => p.supplierName === supplierName)
    return {
      count: list.length,
      total: list.reduce((s, p) => s + p.total, 0),
    }
  }

  const filtered = suppliers.filter((s) => {
    if (!query) return true
    const q = query.toLowerCase()
    return (
      s.name.toLowerCase().includes(q) ||
      (s.contactPerson || "").toLowerCase().includes(q) ||
      (s.phone || "").toLowerCase().includes(q) ||
      (s.category || "").toLowerCase().includes(q)
    )
  })

  const totalPayables = suppliers.reduce((s, sup) => s + supplierBalance(sup.name), 0)
  const totalPurchases = purchases.reduce((s, p) => s + p.total, 0)

  function handleAdd() {
    setError("")
    try {
      const created = addSupplier(form)
      toast.success("Supplier added", { description: created.name })
      setForm({
        name: "",
        contactPerson: "",
        phone: "",
        email: "",
        category: "General",
        address: "",
      })
      setOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Suppliers"
        subtitle="Supplier directory, purchase history, and payables"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Suppliers</p>
              <Truck className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{suppliers.length}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Total Purchases Value</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(totalPurchases)}</p>
            <p className="text-xs text-muted-foreground mt-1">{purchases.length} purchase orders</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Outstanding Payables</p>
            <p className="mt-2 text-2xl font-bold">{formatRWF(totalPayables)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {supplierPayables.filter((p) => p.amount - p.paidAmount > 0).length} open balances
            </p>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search supplier, contact, category..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={() => { setError(""); setOpen(true) }}>
            <Plus className="mr-1.5 h-4 w-4" /> Add Supplier
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-4 w-4" /> Supplier Directory
            </CardTitle>
            <CardDescription>FR-039 Â· FR-040 Â· FR-044</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Purchases</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((s) => {
                  const bal = supplierBalance(s.name)
                  const stats = supplierPurchases(s.name)
                  return (
                    <TableRow key={s.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.address || "â€”"}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5 text-xs">
                          {s.contactPerson && <p className="font-medium">{s.contactPerson}</p>}
                          {s.phone && (
                            <p className="text-muted-foreground flex items-center gap-1">
                              <Phone className="h-3 w-3" /> {s.phone}
                            </p>
                          )}
                          {s.email && (
                            <p className="text-muted-foreground flex items-center gap-1">
                              <Mail className="h-3 w-3" /> {s.email}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{s.category}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <p className="font-medium">{formatRWF(stats.total)}</p>
                        <p className="text-xs text-muted-foreground">{stats.count} orders</p>
                      </TableCell>
                      <TableCell className="text-right">
                        {bal > 0 ? (
                          <Badge variant="destructive">{formatRWF(bal)}</Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          >
                            Settled
                          </Badge>
                        )}
                        {canSeeDebts && bal > 0 && (
                          <p className="text-[10px] text-muted-foreground mt-1">
                            Settle in Finance â†’ Debts
                          </p>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No suppliers found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Supplier</DialogTitle>
            <DialogDescription>FR-039 Â· FR-040</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Supplier name *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Kigali Poultry Supply"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Contact person</Label>
                <Input
                  value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!form.name.trim()}>
              Add supplier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}