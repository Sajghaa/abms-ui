// src/app/(dashboard)/boutique/inventory/page.jsx
"use client"

import { useState } from "react"
import { Boxes, AlertTriangle, History } from "lucide-react"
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
import { formatRWF, formatDate } from "@/lib/format"

export default function InventoryPage() {
  return (
    <AuthGate permission="boutique.inventory.view">
      <InventoryContent />
    </AuthGate>
  )
}

function InventoryContent() {
  const { products, stockMovements, adjustStock } = useBoutiqueStore()
  const { user } = useAuthStore()
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [delta, setDelta] = useState("")
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")

  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel)
  const outOfStock = products.filter((p) => p.stock === 0)

  function openAdjust(product) {
    setSelectedProduct(product)
    setDelta("")
    setReason("")
    setError("")
    setAdjustOpen(true)
  }

  function handleAdjust() {
    setError("")
    try {
      adjustStock({
        productId: selectedProduct.id,
        delta: Number(delta),
        reason,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Stock adjusted", {
        description: `${selectedProduct.name}: ${Number(delta) > 0 ? "+" : ""}${delta} ${selectedProduct.unit}`,
      })
      setAdjustOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Boutique Inventory"
        subtitle="Stock levels, movements, and adjustments"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Products tracked</p>
            <p className="mt-2 text-2xl font-bold">{products.length}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> Low stock
            </p>
            <p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {lowStock.length}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Out of stock</p>
            <p className="mt-2 text-2xl font-bold text-destructive">{outOfStock.length}</p>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Boxes className="h-4 w-4" /> Stock Levels
            </CardTitle>
            <CardDescription>FR-013 Â· FR-018 Â· FR-019 Â· BR-002 Â· BR-003</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right">Reorder at</TableHead>
                  <TableHead className="text-right">Buy</TableHead>
                  <TableHead className="text-right">Sell</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p) => {
                  const isLow = p.stock > 0 && p.stock <= p.reorderLevel
                  const isOut = p.stock === 0
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {p.category}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">{p.unit}</TableCell>
                      <TableCell className="text-right font-semibold">{p.stock}</TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {p.reorderLevel}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {formatRWF(p.buyPrice)}
                      </TableCell>
                      <TableCell className="text-right">{formatRWF(p.sellPrice)}</TableCell>
                      <TableCell>
                        {isOut ? (
                          <Badge variant="destructive">Out</Badge>
                        ) : isLow ? (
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
                            OK
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => openAdjust(p)}>
                          Adjust
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-4 w-4" /> Recent Stock Movements
            </CardTitle>
            <CardDescription>FR-019 Â· BR-003 â€” every movement has a reason</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {stockMovements.slice(0, 15).map((m) => (
                <div key={m.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium">
                      {m.productName}
                      <span
                        className={
                          m.quantity >= 0
                            ? "text-emerald-600 ml-2"
                            : "text-destructive ml-2"
                        }
                      >
                        {m.quantity >= 0 ? "+" : ""}
                        {m.quantity}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {m.reason} Â· {m.recordedBy} Â· {formatDate(m.createdAt)}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {m.type}
                  </Badge>
                </div>
              ))}
              {stockMovements.length === 0 && (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No movements recorded yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </main>

      <Dialog open={adjustOpen} onOpenChange={setAdjustOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust stock â€” {selectedProduct?.name}</DialogTitle>
            <DialogDescription>
              Current stock: {selectedProduct?.stock} {selectedProduct?.unit}. Every adjustment
              requires a documented reason (BR-003).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Change (+/-)</Label>
              <Input
                type="number"
                value={delta}
                onChange={(e) => setDelta(e.target.value)}
                placeholder="e.g. 10 to add, -3 for damaged"
              />
            </div>
            <div className="space-y-2">
              <Label>Reason</Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="New purchase received">New purchase received</SelectItem>
                  <SelectItem value="Damaged stock">Damaged stock</SelectItem>
                  <SelectItem value="Expired stock">Expired stock</SelectItem>
                  <SelectItem value="Lost stock">Lost stock</SelectItem>
                  <SelectItem value="Stock count correction">Stock count correction</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjustOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdjust} disabled={!delta || !reason}>
              Apply adjustment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}