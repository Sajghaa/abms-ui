"use client"

import { useState } from "react"
import { Wheat, Plus, ShoppingCart, ArrowRightLeft, AlertTriangle, History } from "lucide-react"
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
import { useOperationsStore } from "@/lib/operations-store"
import { useFarmStore } from "@/lib/farm-store"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { useAuthStore } from "@/lib/store"
import { formatRWF, formatDate } from "@/lib/format"

export default function FeedManagementPage() {
  return (
    <AuthGate permission="farm.feed">
      <FeedContent />
    </AuthGate>
  )
}

function FeedContent() {
  const {
    farmFeed,
    feedConsumption,
    recordFeedConsumption,
    addFarmFeedPurchase,
    transferFeedFromBoutique,
  } = useOperationsStore()
  const { henGroups, pigGroups } = useFarmStore()
  const { products } = useBoutiqueStore()
  const { user } = useAuthStore()

  const [consumptionOpen, setConsumptionOpen] = useState(false)
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [transferOpen, setTransferOpen] = useState(false)
  const [error, setError] = useState("")

  const [consForm, setConsForm] = useState({
    feedId: "",
    quantity: "",
    targetType: "hen_group",
    targetId: "",
    date: "",
  })
  const [purchForm, setPurchForm] = useState({
    name: "",
    quantity: "",
    unit: "Bag",
    costPerUnit: "",
    supplierName: "",
  })
  const [transForm, setTransForm] = useState({ productId: "", quantity: "" })

  const feedProducts = products.filter((p) =>
    p.category === "Animal Feed" || p.name.toLowerCase().includes("feed") || p.name.toLowerCase().includes("mash") || p.name.toLowerCase().includes("bran")
  )

  const totalConsumptionCost = feedConsumption.reduce((s, c) => s + c.totalCost, 0)

  const targetOptions = consForm.targetType === "hen_group"
    ? henGroups.map((g) => ({ id: g.id, label: `${g.reference} · ${g.name}` }))
    : pigGroups.map((g) => ({ id: g.id, label: `${g.reference} · ${g.name}` }))

  function handleConsumption() {
    setError("")
    try {
      const feed = farmFeed.find((f) => f.id === consForm.feedId)
      const target = targetOptions.find((t) => t.id === consForm.targetId)
      if (!feed) throw new Error("Select a feed.")
      if (!target) throw new Error("Select a target group.")

      recordFeedConsumption({
        feedId: consForm.feedId,
        quantity: consForm.quantity,
        targetType: consForm.targetType,
        targetId: consForm.targetId,
        targetName: target.label,
        date: consForm.date,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Feed consumption recorded")
      setConsForm({ feedId: "", quantity: "", targetType: "hen_group", targetId: "", date: "" })
      setConsumptionOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  function handlePurchase() {
    setError("")
    try {
      addFarmFeedPurchase({
        ...purchForm,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Feed purchase recorded")
      setPurchForm({ name: "", quantity: "", unit: "Bag", costPerUnit: "", supplierName: "" })
      setPurchaseOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  function handleTransfer() {
    setError("")
    try {
      const transfer = transferFeedFromBoutique({
        boutiqueProductId: transForm.productId,
        quantity: transForm.quantity,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Feed transferred to farm", {
        description: `${transfer.reference} · ${transfer.quantity} ${transfer.unit}`,
      })
      setTransForm({ productId: "", quantity: "" })
      setTransferOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Feed Management"
        subtitle="Farm feed inventory, consumption, and cost tracking"
      />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Feed inventory cards */}
        <div className="grid gap-4 md:grid-cols-3">
          {farmFeed.map((f) => {
            const isLow = f.quantity <= f.reorderLevel
            return (
              <Card key={f.id} className={isLow ? "border-amber-500/40" : ""}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Wheat className="h-4 w-4 text-primary" /> {f.name}
                    </CardTitle>
                    {isLow && (
                      <Badge
                        variant="secondary"
                        className="bg-amber-500/15 text-amber-700 dark:text-amber-400"
                      >
                        <AlertTriangle className="h-3 w-3 mr-1" /> Low
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-baseline gap-1">
                    <p className="text-3xl font-bold">{f.quantity}</p>
                    <p className="text-sm text-muted-foreground">{f.unit}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Avg cost: {formatRWF(f.avgCostPerUnit)} / {f.unit} · Reorder at {f.reorderLevel}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Stock value: {formatRWF(f.quantity * f.avgCostPerUnit)}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 justify-end">
          <Button variant="outline" onClick={() => { setError(""); setTransferOpen(true) }}>
            <ArrowRightLeft className="mr-1.5 h-4 w-4" /> Transfer from boutique
          </Button>
          <Button variant="outline" onClick={() => { setError(""); setPurchaseOpen(true) }}>
            <ShoppingCart className="mr-1.5 h-4 w-4" /> Record feed purchase
          </Button>
          <Button onClick={() => { setError(""); setConsumptionOpen(true) }}>
            <Plus className="mr-1.5 h-4 w-4" /> Record consumption
          </Button>
        </div>

        {/* Consumption history */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-4 w-4" /> Feed Consumption History
            </CardTitle>
            <CardDescription>
              FR-091 – FR-094 · BR-013 · Total consumption cost: {formatRWF(totalConsumptionCost)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {feedConsumption.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No consumption records yet.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Feed</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Cost</TableHead>
                    <TableHead>Recorded by</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feedConsumption.slice(0, 20).map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(c.date)}
                      </TableCell>
                      <TableCell className="font-medium">{c.feedName}</TableCell>
                      <TableCell className="text-xs">{c.targetName}</TableCell>
                      <TableCell className="text-right">
                        {c.quantity} {c.unit}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatRWF(c.totalCost)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {c.recordedBy}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Record consumption dialog */}
      <Dialog open={consumptionOpen} onOpenChange={setConsumptionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Feed Consumption</DialogTitle>
            <DialogDescription>FR-091 – FR-094 · BR-013</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Feed</Label>
              <Select value={consForm.feedId} onValueChange={(v) => setConsForm({ ...consForm, feedId: v })}>
                <SelectTrigger><SelectValue placeholder="Select feed" /></SelectTrigger>
                <SelectContent>
                  {farmFeed.map((f) => (
                    <SelectItem key={f.id} value={f.id} disabled={f.quantity <= 0}>
                      {f.name} · {f.quantity} {f.unit} available
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Target type</Label>
                <Select
                  value={consForm.targetType}
                  onValueChange={(v) => setConsForm({ ...consForm, targetType: v, targetId: "" })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hen_group">Hen group</SelectItem>
                    <SelectItem value="pig_group">Pig group</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Target group</Label>
                <Select value={consForm.targetId} onValueChange={(v) => setConsForm({ ...consForm, targetId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {targetOptions.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input
                  type="number"
                  value={consForm.quantity}
                  onChange={(e) => setConsForm({ ...consForm, quantity: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={consForm.date}
                  onChange={(e) => setConsForm({ ...consForm, date: e.target.value })}
                />
              </div>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConsumptionOpen(false)}>Cancel</Button>
            <Button
              onClick={handleConsumption}
              disabled={!consForm.feedId || !consForm.quantity || !consForm.targetId}
            >
              Record consumption
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record purchase dialog */}
      <Dialog open={purchaseOpen} onOpenChange={setPurchaseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Feed Purchase</DialogTitle>
            <DialogDescription>FR-089 — adds directly to farm feed inventory</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Feed name</Label>
              <Input
                value={purchForm.name}
                onChange={(e) => setPurchForm({ ...purchForm, name: e.target.value })}
                placeholder="e.g. Layer Mash"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input
                  type="number"
                  value={purchForm.quantity}
                  onChange={(e) => setPurchForm({ ...purchForm, quantity: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Unit</Label>
                <Select value={purchForm.unit} onValueChange={(v) => setPurchForm({ ...purchForm, unit: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bag">Bag</SelectItem>
                    <SelectItem value="Kg">Kg</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Cost per unit (RWF)</Label>
                <Input
                  type="number"
                  value={purchForm.costPerUnit}
                  onChange={(e) => setPurchForm({ ...purchForm, costPerUnit: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Supplier (optional)</Label>
                <Input
                  value={purchForm.supplierName}
                  onChange={(e) => setPurchForm({ ...purchForm, supplierName: e.target.value })}
                />
              </div>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPurchaseOpen(false)}>Cancel</Button>
            <Button onClick={handlePurchase} disabled={!purchForm.name || !purchForm.quantity}>
              Add purchase
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Transfer from boutique dialog */}
      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transfer Feed from Boutique</DialogTitle>
            <DialogDescription>
              FR-090 · BR-007 — deducts boutique stock, adds to farm feed. Not revenue.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Boutique feed product</Label>
              <Select value={transForm.productId} onValueChange={(v) => setTransForm({ ...transForm, productId: v })}>
                <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                <SelectContent>
                  {feedProducts.map((p) => (
                    <SelectItem key={p.id} value={p.id} disabled={p.stock <= 0}>
                      {p.name} · {p.stock} {p.unit} available
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input
                type="number"
                value={transForm.quantity}
                onChange={(e) => setTransForm({ ...transForm, quantity: e.target.value })}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTransferOpen(false)}>Cancel</Button>
            <Button
              onClick={handleTransfer}
              disabled={!transForm.productId || !transForm.quantity}
            >
              Transfer to farm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}