// src/components/boutique/sale-form.jsx
"use client"

import { useState } from "react"
import { Plus, Trash2, AlertTriangle, Check } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { useAuthStore } from "@/lib/store"
import { formatRWF } from "@/lib/format"

export function SaleForm({ onSuccess, onCancel }) {
  const { products, customers, createSale } = useBoutiqueStore()
  const { user } = useAuthStore()

  const [items, setItems] = useState([
    { productId: "", quantity: 1, unitPrice: 0, name: "" },
  ])
  const [customerId, setCustomerId] = useState("walk-in")
  const [cash, setCash] = useState("")
  const [mobileMoney, setMobileMoney] = useState("")
  const [credit, setCredit] = useState("")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const activeProducts = products.filter((p) => p.active)
  const total = items.reduce(
    (s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0),
    0
  )
  const paid = Number(cash || 0) + Number(mobileMoney || 0)
  const creditNum = Number(credit || 0)
  const remaining = total - (paid + creditNum)
  const outstanding = Math.max(total - paid, 0)

  function addItem() {
    setItems((prev) => [
      ...prev,
      { productId: "", quantity: 1, unitPrice: 0, name: "" },
    ])
  }

  function updateItem(index, patch) {
    setItems((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], ...patch }
      if (patch.productId) {
        const product = activeProducts.find((p) => p.id === patch.productId)
        if (product) {
          next[index].unitPrice = product.sellPrice
          next[index].name = product.name
        }
      }
      return next
    })
  }

  function removeItem(index) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError("")

    if (items.length === 0) {
      setError("Add at least one product to the sale (BR-001).")
      return
    }
    for (const item of items) {
      if (!item.productId) {
        setError("Every line must have a selected product.")
        return
      }
      if (!Number(item.quantity) || Number(item.quantity) <= 0) {
        setError("Every line must have a quantity greater than zero.")
        return
      }
    }
    if (creditNum > 0 && customerId === "walk-in") {
      setError("Credit sales require a customer to be selected (BR-005).")
      return
    }
    if (paid + creditNum !== total) {
      setError(
        `Payment breakdown must equal the sale total (${formatRWF(total)}). Currently assigned: ${formatRWF(
          paid + creditNum
        )}.`
      )
      return
    }

    setSubmitting(true)
    try {
      const sale = createSale({
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          quantity: Number(i.quantity),
          unitPrice: Number(i.unitPrice),
        })),
        customerId: customerId === "walk-in" ? null : customerId,
        cash: Number(cash || 0),
        mobileMoney: Number(mobileMoney || 0),
        credit: creditNum,
        recordedBy: user?.name || "Unknown",
      })
      toast.success(`Sale ${sale.reference} recorded`, {
        description: `${formatRWF(sale.total)} · ${sale.customerName}`,
      })
      onSuccess?.(sale)
    } catch (err) {
      setError(err.message || "Could not record sale.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Customer */}
      <div className="space-y-2">
        <Label>Customer (required for credit)</Label>
        <Select value={customerId} onValueChange={setCustomerId}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="walk-in">Walk-in customer</SelectItem>
            {customers.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
                {c.outstandingBalance > 0
                  ? ` — owes ${formatRWF(c.outstandingBalance)}`
                  : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Items */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Items</Label>
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Add item
          </Button>
        </div>

        {items.map((item, index) => {
          const product = activeProducts.find((p) => p.id === item.productId)
          const maxStock = product?.stock ?? 0
          const overStock =
            item.productId && Number(item.quantity) > maxStock

          return (
            <div key={index} className="rounded-lg border p-3 space-y-2">
              <div className="flex items-start gap-2">
                <div className="flex-1">
                  <Select
                    value={item.productId}
                    onValueChange={(v) => updateItem(index, { productId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {activeProducts.map((p) => (
                        <SelectItem
                          key={p.id}
                          value={p.id}
                          disabled={p.stock <= 0}
                        >
                          {p.name} · {p.stock} {p.unit} · {formatRWF(p.sellPrice)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(index)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2 items-end">
                <div>
                  <Label className="text-xs">Quantity</Label>
                  <Input
                    type="number"
                    min="1"
                    max={maxStock}
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(index, { quantity: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label className="text-xs">Unit price (RWF)</Label>
                  <Input
                    type="number"
                    value={item.unitPrice}
                    onChange={(e) =>
                      updateItem(index, { unitPrice: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label className="text-xs">Subtotal</Label>
                  <div className="h-9 flex items-center justify-end px-3 rounded-md border bg-muted/40 text-sm font-medium">
                    {formatRWF(
                      (Number(item.quantity) || 0) *
                        (Number(item.unitPrice) || 0)
                    )}
                  </div>
                </div>
              </div>

              {product && (
                <p className="text-[11px] text-muted-foreground">
                  Available stock: {maxStock} {product.unit}
                </p>
              )}
              {overStock && (
                <p className="text-[11px] text-destructive flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  Quantity exceeds available stock (BR-002).
                </p>
              )}
            </div>
          )
        })}
      </div>

      <Separator />

      {/* Totals & payment split */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Total</span>
          <span className="text-xl font-bold">{formatRWF(total)}</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label className="text-xs">Cash</Label>
            <Input
              type="number"
              min="0"
              value={cash}
              onChange={(e) => setCash(e.target.value)}
              placeholder="0"
            />
          </div>
          <div>
            <Label className="text-xs">Mobile Money</Label>
            <Input
              type="number"
              min="0"
              value={mobileMoney}
              onChange={(e) => setMobileMoney(e.target.value)}
              placeholder="0"
            />
          </div>
          <div>
            <Label className="text-xs">Credit</Label>
            <Input
              type="number"
              min="0"
              value={credit}
              onChange={(e) => setCredit(e.target.value)}
              placeholder="0"
            />
          </div>
        </div>

        <div className="rounded-lg bg-muted/50 p-3 space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Assigned to payment</span>
            <span className="font-medium">{formatRWF(paid + creditNum)}</span>
          </div>
          {remaining !== 0 && (
            <div className="flex justify-between text-destructive">
              <span>{remaining > 0 ? "Unassigned amount" : "Over-assigned"}</span>
              <span className="font-medium">{formatRWF(Math.abs(remaining))}</span>
            </div>
          )}
          {outstanding > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Will be added to customer debt
              </span>
              <span className="font-medium">{formatRWF(outstanding)}</span>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-3 text-sm text-destructive flex gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          <Check className="mr-1.5 h-4 w-4" />
          {submitting ? "Recording..." : "Record sale"}
        </Button>
      </div>
    </form>
  )
}