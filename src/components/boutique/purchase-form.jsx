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
import { Textarea } from "@/components/ui/textarea"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { useAuthStore } from "@/lib/store"
import { formatRWF } from "@/lib/format"

export function PurchaseForm({ onSuccess, onCancel }) {
  const { products, suppliers, createPurchase } = useBoutiqueStore()
  const { user } = useAuthStore()

  const [supplierId, setSupplierId] = useState("")
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [paymentMethod, setPaymentMethod] = useState("cash")
  const [paidAmount, setPaidAmount] = useState("")
  const [notes, setNotes] = useState("")
  const [items, setItems] = useState([
    { productId: "", name: "", quantity: 1, unitPrice: 0 },
  ])
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const total = items.reduce(
    (s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0),
    0
  )
  const paid = Number(paidAmount || 0)
  const balance = Math.max(total - paid, 0)

  function addItem() {
    setItems((prev) => [
      ...prev,
      { productId: "", name: "", quantity: 1, unitPrice: 0 },
    ])
  }

  function updateItem(index, patch) {
    setItems((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], ...patch }
      if (patch.productId) {
        const p = products.find((x) => x.id === patch.productId)
        if (p) {
          next[index].name = p.name
          next[index].unitPrice = p.buyPrice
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

    if (!supplierId) {
      setError("Select a supplier.")
      return
    }
    if (items.length === 0) {
      setError("Add at least one product.")
      return
    }
    for (const item of items) {
      if (!item.productId) {
        setError("Every line must have a selected product.")
        return
      }
      if (!Number(item.quantity) || Number(item.quantity) <= 0) {
        setError("Every line must have quantity greater than zero.")
        return
      }
    }
    if (paid > total) {
      setError("Paid amount cannot exceed total.")
      return
    }

    setSubmitting(true)
    try {
      const purchase = createPurchase({
        supplierId,
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          quantity: Number(i.quantity),
          unitPrice: Number(i.unitPrice),
        })),
        paidAmount: paid,
        paymentMethod,
        date,
        notes,
        recordedBy: user?.name || "Unknown",
      })

      toast.success(`Purchase ${purchase.reference} recorded`, {
        description: `${formatRWF(purchase.total)} · stock updated`,
      })
      onSuccess?.(purchase)
    } catch (err) {
      setError(err.message || "Could not record purchase.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-2">
          <Label>Supplier *</Label>
          <Select value={supplierId} onValueChange={setSupplierId}>
            <SelectTrigger>
              <SelectValue placeholder="Select supplier" />
            </SelectTrigger>
            <SelectContent>
              {suppliers.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Purchase date</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Items</Label>
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Add item
          </Button>
        </div>

        {items.map((item, index) => (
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
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} · current {p.stock} {p.unit} · buy {formatRWF(p.buyPrice)}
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
                  value={item.quantity}
                  onChange={(e) => updateItem(index, { quantity: e.target.value })}
                />
              </div>
              <div>
                <Label className="text-xs">Unit buy price (RWF)</Label>
                <Input
                  type="number"
                  value={item.unitPrice}
                  onChange={(e) => updateItem(index, { unitPrice: e.target.value })}
                />
              </div>
              <div>
                <Label className="text-xs">Subtotal</Label>
                <div className="h-9 flex items-center justify-end px-3 rounded-md border bg-muted/40 text-sm font-medium">
                  {formatRWF(
                    (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0)
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Separator />

      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Purchase total</span>
          <span className="text-xl font-bold">{formatRWF(total)}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-2">
            <Label>Payment method</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="mobile_money">Mobile Money</SelectItem>
                <SelectItem value="credit">Credit / Pay later</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Amount paid now (RWF)</Label>
            <Input
              type="number"
              min="0"
              max={total}
              value={paidAmount}
              onChange={(e) => setPaidAmount(e.target.value)}
              placeholder={paymentMethod === "credit" ? "0" : String(total)}
            />
          </div>
        </div>

        <div className="rounded-lg bg-muted/50 p-3 text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Paid now</span>
            <span className="font-medium">{formatRWF(paid)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Supplier balance (payable)</span>
            <span className="font-medium">{formatRWF(balance)}</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Notes (optional)</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Delivery batch / invoice number"
          />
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
          {submitting ? "Recording..." : "Record purchase"}
        </Button>
      </div>
    </form>
  )
}