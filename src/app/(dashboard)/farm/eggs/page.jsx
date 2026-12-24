"use client"

import { useState } from "react"
import {
  Egg,
  Plus,
  ArrowRightLeft,
  ShoppingCart,
  AlertTriangle,
  Store,
  Sprout,
  PackageX,
} from "lucide-react"
import { toast } from "sonner"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import {
  useOperationsStore,
  getBatchRemaining,
  getBatchBreakdown,
} from "@/lib/operations-store"
import { useFarmStore } from "@/lib/farm-store"
import { useAuthStore } from "@/lib/store"
import { can } from "@/lib/permissions"
import { formatRWF, formatDate } from "@/lib/format"

export default function EggProductionPage() {
  return (
    <AuthGate permission="farm.eggs.view">
      <EggProductionContent />
    </AuthGate>
  )
}

function EggProductionContent() {
  const { eggBatches, recordEggProduction, recordEggPurchase, distributeEggBatch } = useOperationsStore()
  const { henGroups } = useFarmStore()
  const { user } = useAuthStore()
  const role = user?.role

  const canManage = can(role, "farm.eggs.manage") // owner-only production actions
  const canTransfer = can(role, "farm.transfers.workflow")
  const canFarmSale = can(role, "farm.sales")

  const [collectionOpen, setCollectionOpen] = useState(false)
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [detailBatch, setDetailBatch] = useState(null)
  const [distributeBatch, setDistributeBatch] = useState(null)
  const [distributeType, setDistributeType] = useState("transfer")
  const [distForm, setDistForm] = useState({ quantity: "", unitPrice: "", customerName: "", paymentMethod: "cash", note: "" })
  const [distError, setDistError] = useState("")

  const [collectionForm, setCollectionForm] = useState({ henGroupId: "", date: "", quantity: "", costPerTray: "3200" })
  const [collectionError, setCollectionError] = useState("")
  const [purchaseForm, setPurchaseForm] = useState({ supplierName: "", date: "", quantity: "", costPerTray: "3500" })
  const [purchaseError, setPurchaseError] = useState("")

  const farmBatches = eggBatches.filter((b) => b.source === "FARM")
  const purchasedBatches = eggBatches.filter((b) => b.source === "PURCHASED")

  const totalAvailable = farmBatches.reduce((s, b) => s + getBatchRemaining(b), 0)
  const totalProduced = farmBatches.reduce((s, b) => s + b.quantity, 0)
  const totalTransferred = farmBatches.reduce(
    (s, b) => s + getBatchBreakdown(b).transferred,
    0
  )

  function handleRecordCollection() {
    setCollectionError("")
    try {
      const batch = recordEggProduction({
        henGroupId: collectionForm.henGroupId,
        date: collectionForm.date,
        quantity: collectionForm.quantity,
        costPerTray: collectionForm.costPerTray,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Egg production recorded", {
        description: `${batch.reference} Â· ${batch.quantity} tray(s)`,
      })
      setCollectionForm({ henGroupId: "", date: "", quantity: "", costPerTray: "3200" })
      setCollectionOpen(false)
    } catch (err) {
      setCollectionError(err.message)
    }
  }

  function handleRecordPurchase() {
    setPurchaseError("")
    try {
      const batch = recordEggPurchase({
        supplierName: purchaseForm.supplierName,
        date: purchaseForm.date,
        quantity: purchaseForm.quantity,
        costPerTray: purchaseForm.costPerTray,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Egg purchase recorded", {
        description: `${batch.reference} Â· added to boutique stock`,
      })
      setPurchaseForm({ supplierName: "", date: "", quantity: "", costPerTray: "3500" })
      setPurchaseOpen(false)
    } catch (err) {
      setPurchaseError(err.message)
    }
  }

  function openDistribute(batch, type) {
    setDistributeBatch(batch)
    setDistributeType(type)
    setDistForm({ quantity: "", unitPrice: "", customerName: "", paymentMethod: "cash", note: "" })
    setDistError("")
  }

  function handleDistribute() {
    setDistError("")
    try {
      const result = distributeEggBatch({
        eggBatchId: distributeBatch.id,
        type: distributeType,
        quantity: distForm.quantity,
        unitPrice: distForm.unitPrice,
        customerName: distForm.customerName,
        paymentMethod: distForm.paymentMethod,
        note: distForm.note,
        recordedBy: user?.name || "Unknown",
      })

      if (distributeType === "transfer") {
        toast.success("Eggs transferred to boutique", {
          description: `${result.transfer.reference} Â· ${distForm.quantity} tray(s) Â· Internal (not revenue)`,
        })
      } else if (distributeType === "farm_sale") {
        toast.success("Farm sale recorded", {
          description: `${result.sale.reference} Â· ${formatRWF(result.sale.total)}`,
        })
      } else {
        toast.success("Damaged eggs recorded")
      }
      setDistributeBatch(null)
    } catch (err) {
      setDistError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Egg Production"
        subtitle="Daily collection, batch tracking, and distribution"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Total Produced (Farm)</p>
            <p className="mt-2 text-2xl font-bold">{totalProduced} trays</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Transferred to Boutique</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {totalTransferred} trays
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Available for Transfer</p>
            <p className="mt-2 text-2xl font-bold">{totalAvailable} trays</p>
          </Card>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 justify-end">
          {canManage && (
            <>
              <Button variant="outline" onClick={() => setPurchaseOpen(true)}>
                <ShoppingCart className="mr-1.5 h-4 w-4" /> Record egg purchase
              </Button>
              <Button onClick={() => setCollectionOpen(true)}>
                <Plus className="mr-1.5 h-4 w-4" /> Record daily collection
              </Button>
            </>
          )}
        </div>

        {/* Farm batches table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sprout className="h-4 w-4" /> Farm-Produced Batches
            </CardTitle>
            <CardDescription>
              FR-046 â€“ FR-055 Â· BR-008 Â· BR-009 â€” every produced egg is either transferred, sold, damaged, or retained
            </CardDescription>
          </CardHeader>
          <CardContent>
            {farmBatches.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No farm egg batches yet.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Hen group</TableHead>
                    <TableHead className="text-right">Produced</TableHead>
                    <TableHead>Distribution</TableHead>
                    <TableHead className="text-right">Remaining</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {farmBatches.map((b) => {
                    const remaining = getBatchRemaining(b)
                    const breakdown = getBatchBreakdown(b)
                    return (
                      <TableRow key={b.id}>
                        <TableCell>
                          <button
                            className="font-medium hover:underline text-left"
                            onClick={() => setDetailBatch(b)}
                          >
                            {b.reference}
                          </button>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDate(b.date)}
                        </TableCell>
                        <TableCell className="text-xs">
                          {b.henGroupReference || "â€”"}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {b.quantity}
                        </TableCell>
                        <TableCell>
                          <DistributionBar batch={b} breakdown={breakdown} />
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {remaining > 0 ? (
                            <Badge variant="secondary">{remaining} trays</Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">Fully distributed</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {remaining > 0 && (
                            <div className="flex flex-wrap gap-1 justify-end">
                              {canTransfer && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openDistribute(b, "transfer")}
                                >
                                  Transfer
                                </Button>
                              )}
                              {canFarmSale && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openDistribute(b, "farm_sale")}
                                >
                                  Farm sale
                                </Button>
                              )}
                              {canManage && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => openDistribute(b, "damaged")}
                                >
                                  Damaged
                                </Button>
                              )}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Purchased batches table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="h-4 w-4" /> Purchased Egg Batches
            </CardTitle>
            <CardDescription>
              FR-050 Â· BR-008 â€” kept distinguishable from farm-produced eggs
            </CardDescription>
          </CardHeader>
          <CardContent>
            {purchasedBatches.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No purchased egg batches.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead className="text-right">Trays</TableHead>
                    <TableHead className="text-right">Cost / tray</TableHead>
                    <TableHead className="text-right">Total cost</TableHead>
                    <TableHead>Destination</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {purchasedBatches.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{b.reference}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(b.date)}
                      </TableCell>
                      <TableCell className="text-xs">{b.supplierName}</TableCell>
                      <TableCell className="text-right font-semibold">{b.quantity}</TableCell>
                      <TableCell className="text-right">{formatRWF(b.costPerTray)}</TableCell>
                      <TableCell className="text-right">{formatRWF(b.totalCost)}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">Boutique stock</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Record daily collection */}
      <Dialog open={collectionOpen} onOpenChange={setCollectionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Daily Egg Collection</DialogTitle>
            <DialogDescription>FR-046 Â· FR-047 Â· FR-048 â€” 1 tray = 30 eggs</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Hen group</Label>
              <Select
                value={collectionForm.henGroupId}
                onValueChange={(v) => setCollectionForm({ ...collectionForm, henGroupId: v })}
              >
                <SelectTrigger><SelectValue placeholder="Select hen group" /></SelectTrigger>
                <SelectContent>
                  {henGroups.map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.reference} Â· {g.name} ({g.currentQuantity} hens)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Collection date</Label>
                <Input
                  type="date"
                  value={collectionForm.date}
                  onChange={(e) => setCollectionForm({ ...collectionForm, date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Trays collected</Label>
                <Input
                  type="number"
                  step="0.5"
                  value={collectionForm.quantity}
                  onChange={(e) => setCollectionForm({ ...collectionForm, quantity: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Cost per tray (RWF, optional)</Label>
              <Input
                type="number"
                value={collectionForm.costPerTray}
                onChange={(e) => setCollectionForm({ ...collectionForm, costPerTray: e.target.value })}
              />
              <p className="text-[11px] text-muted-foreground">
                Estimated production cost per tray â€” used for profitability valuation.
              </p>
            </div>
            {collectionError && <p className="text-sm text-destructive">{collectionError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCollectionOpen(false)}>Cancel</Button>
            <Button
              onClick={handleRecordCollection}
              disabled={!collectionForm.henGroupId || !collectionForm.quantity}
            >
              Record collection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record egg purchase */}
      <Dialog open={purchaseOpen} onOpenChange={setPurchaseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Egg Purchase</DialogTitle>
            <DialogDescription>
              FR-050 â€” creates a PURCHASED batch and adds directly to boutique stock (BR-008)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Supplier name</Label>
              <Input
                value={purchaseForm.supplierName}
                onChange={(e) => setPurchaseForm({ ...purchaseForm, supplierName: e.target.value })}
                placeholder="e.g. Kigali Poultry Supply"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={purchaseForm.date}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Trays purchased</Label>
                <Input
                  type="number"
                  value={purchaseForm.quantity}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, quantity: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Cost per tray (RWF)</Label>
              <Input
                type="number"
                value={purchaseForm.costPerTray}
                onChange={(e) => setPurchaseForm({ ...purchaseForm, costPerTray: e.target.value })}
              />
            </div>
            {purchaseError && <p className="text-sm text-destructive">{purchaseError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPurchaseOpen(false)}>Cancel</Button>
            <Button
              onClick={handleRecordPurchase}
              disabled={!purchaseForm.supplierName || !purchaseForm.quantity}
            >
              Record purchase
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Distribution dialog */}
      <Dialog open={!!distributeBatch} onOpenChange={(o) => !o && setDistributeBatch(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {distributeType === "transfer" && "Transfer to Boutique"}
              {distributeType === "farm_sale" && "Direct Farm Sale"}
              {distributeType === "damaged" && "Record Damaged Eggs"}
            </DialogTitle>
            <DialogDescription>
              {distributeBatch?.reference} Â· {getBatchRemaining(distributeBatch || { quantity: 0, source: "FARM", distributions: [] })} tray(s) remaining
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Quantity (trays)</Label>
              <Input
                type="number"
                step="0.5"
                value={distForm.quantity}
                onChange={(e) => setDistForm({ ...distForm, quantity: e.target.value })}
              />
            </div>

            {distributeType === "transfer" && (
              <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                <strong>Internal transfer (BR-007):</strong> this adds {distForm.quantity || 0} tray(s) to boutique &ldquo;Farm Eggs&rdquo; stock and does <strong>not</strong> count as revenue.
              </div>
            )}

            {distributeType === "farm_sale" && (
              <>
                <div className="space-y-2">
                  <Label>Unit price (RWF / tray)</Label>
                  <Input
                    type="number"
                    value={distForm.unitPrice}
                    onChange={(e) => setDistForm({ ...distForm, unitPrice: e.target.value })}
                    placeholder="e.g. 4500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label>Customer</Label>
                    <Input
                      value={distForm.customerName}
                      onChange={(e) => setDistForm({ ...distForm, customerName: e.target.value })}
                      placeholder="Walk-in"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Payment method</Label>
                    <Select
                      value={distForm.paymentMethod}
                      onValueChange={(v) => setDistForm({ ...distForm, paymentMethod: v })}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="mobile_money">Mobile Money</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {distForm.quantity && distForm.unitPrice && (
                  <div className="rounded-lg bg-muted/50 p-3 text-sm flex justify-between">
                    <span className="text-muted-foreground">Farm revenue</span>
                    <span className="font-bold">
                      {formatRWF(Number(distForm.quantity) * Number(distForm.unitPrice))}
                    </span>
                  </div>
                )}
              </>
            )}

            {distributeType === "damaged" && (
              <div className="space-y-2">
                <Label>Note (optional)</Label>
                <Textarea
                  value={distForm.note}
                  onChange={(e) => setDistForm({ ...distForm, note: e.target.value })}
                  placeholder="e.g. Broken during handling"
                />
              </div>
            )}

            {distError && <p className="text-sm text-destructive">{distError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDistributeBatch(null)}>Cancel</Button>
            <Button
              onClick={handleDistribute}
              disabled={
                !distForm.quantity ||
                (distributeType === "farm_sale" && !distForm.unitPrice)
              }
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Batch detail sheet */}
      <Sheet open={!!detailBatch} onOpenChange={(o) => !o && setDetailBatch(null)}>
        <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{detailBatch?.reference}</SheetTitle>
            <SheetDescription>
              {detailBatch?.source === "FARM" ? "Farm-produced batch" : "Purchased batch"} Â·{" "}
              {detailBatch?.date}
            </SheetDescription>
          </SheetHeader>
          {detailBatch && (
            <div className="mt-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Produced</p>
                  <p className="text-xl font-bold">{detailBatch.quantity}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Remaining</p>
                  <p className="text-xl font-bold">{getBatchRemaining(detailBatch)}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Distribution History</h3>
                {detailBatch.distributions.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No distributions yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {detailBatch.distributions.map((d) => (
                      <div key={d.id} className="flex items-start justify-between border-b pb-2 last:border-0 text-xs">
                        <div>
                          <p className="font-medium capitalize">
                            {d.type === "transfer" && "â†’ Boutique transfer"}
                            {d.type === "farm_sale" && "â†’ Farm sale"}
                            {d.type === "damaged" && "âœ• Damaged"}
                          </p>
                          <p className="text-muted-foreground">
                            {d.date}
                            {d.reference ? ` Â· ${d.reference}` : ""}
                            {d.amount ? ` Â· ${formatRWF(d.amount)}` : ""}
                            {d.note ? ` Â· ${d.note}` : ""}
                          </p>
                        </div>
                        <span className="font-semibold">{d.quantity}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}

function DistributionBar({ batch, breakdown }) {
  const total = batch.quantity || 1
  const pct = (v) => (v / total) * 100
  return (
    <div className="space-y-1 min-w-[160px]">
      <div className="flex h-2 rounded-full overflow-hidden bg-muted">
        {breakdown.transferred > 0 && (
          <div className="bg-emerald-500" style={{ width: `${pct(breakdown.transferred)}%` }} />
        )}
        {breakdown.soldDirect > 0 && (
          <div className="bg-amber-500" style={{ width: `${pct(breakdown.soldDirect)}%` }} />
        )}
        {breakdown.damaged > 0 && (
          <div className="bg-destructive" style={{ width: `${pct(breakdown.damaged)}%` }} />
        )}
        {breakdown.remaining > 0 && (
          <div className="bg-muted-foreground/30" style={{ width: `${pct(breakdown.remaining)}%` }} />
        )}
      </div>
      <div className="flex flex-wrap gap-2 text-[10px] text-muted-foreground">
        {breakdown.transferred > 0 && <span>â†’ {breakdown.transferred} boutique</span>}
        {breakdown.soldDirect > 0 && <span>â‚£ {breakdown.soldDirect} farm sale</span>}
        {breakdown.damaged > 0 && <span>âœ• {breakdown.damaged} damaged</span>}
        {breakdown.remaining > 0 && <span>â—¦ {breakdown.remaining} retained</span>}
      </div>
    </div>
  )
}