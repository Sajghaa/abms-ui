// src/app/(dashboard)/boutique/products/page.jsx
"use client"

import { useState } from "react"
import { Package, Plus } from "lucide-react"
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
import { useAuthStore } from "@/lib/store"
import { can } from "@/lib/permissions"
import { formatRWF } from "@/lib/format"

const CATEGORIES = ["Animal Feed", "Eggs", "Groceries", "Other"]
const UNITS = ["Piece", "Bag", "Kg", "Tray", "Eggs"]

export default function ProductsPage() {
  return (
    <AuthGate permission="boutique.products.view">
      <ProductsContent />
    </AuthGate>
  )
}

function ProductsContent() {
  const { products, addProduct } = useBoutiqueStore()
  const { user } = useAuthStore()
  const canManage = can(user?.role, "boutique.products.manage")

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: "",
    category: "Groceries",
    unit: "Piece",
    buyPrice: "",
    sellPrice: "",
    stock: "",
    reorderLevel: "",
  })

  function handleAdd() {
    if (!form.name.trim() || !form.sellPrice) return
    addProduct({
      name: form.name.trim(),
      category: form.category,
      unit: form.unit,
      buyPrice: Number(form.buyPrice || 0),
      sellPrice: Number(form.sellPrice || 0),
      stock: Number(form.stock || 0),
      reorderLevel: Number(form.reorderLevel || 0),
    })
    toast.success("Product added", { description: form.name.trim() })
    setForm({
      name: "",
      category: "Groceries",
      unit: "Piece",
      buyPrice: "",
      sellPrice: "",
      stock: "",
      reorderLevel: "",
    })
    setOpen(false)
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Products" subtitle="Boutique product catalog" />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {canManage && (
          <div className="flex justify-end">
            <Button onClick={() => setOpen(true)}>
              <Plus className="mr-1.5 h-4 w-4" /> Add Product
            </Button>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-4 w-4" /> Product Catalog
            </CardTitle>
            <CardDescription>FR-007 – FR-012</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead className="text-right">Buy</TableHead>
                  <TableHead className="text-right">Sell</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">{p.category}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">{p.unit}</TableCell>
                    <TableCell className="text-right">{formatRWF(p.buyPrice)}</TableCell>
                    <TableCell className="text-right">{formatRWF(p.sellPrice)}</TableCell>
                    <TableCell className="text-right font-medium">{p.stock}</TableCell>
                    <TableCell>
                      {p.stock === 0 ? (
                        <Badge variant="destructive">Out</Badge>
                      ) : p.stock <= p.reorderLevel ? (
                        <Badge
                          variant="secondary"
                          className="bg-amber-500/15 text-amber-700 dark:text-amber-400"
                        >
                          Low
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                        >
                          Active
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Product</DialogTitle>
            <DialogDescription>FR-007 · FR-008 · FR-009 · FR-010</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Unit</Label>
                <Select
                  value={form.unit}
                  onValueChange={(v) => setForm({ ...form, unit: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {UNITS.map((u) => (
                      <SelectItem key={u} value={u}>
                        {u}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Buy price (RWF)</Label>
                <Input
                  type="number"
                  value={form.buyPrice}
                  onChange={(e) => setForm({ ...form, buyPrice: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Sell price (RWF)</Label>
                <Input
                  type="number"
                  value={form.sellPrice}
                  onChange={(e) => setForm({ ...form, sellPrice: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Opening stock</Label>
                <Input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Reorder level</Label>
                <Input
                  type="number"
                  value={form.reorderLevel}
                  onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={!form.name.trim() || !form.sellPrice}>
              Add product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}