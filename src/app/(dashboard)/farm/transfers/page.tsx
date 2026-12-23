"use client"

import { useState } from "react"
import { ArrowLeftRight, Plus, ArrowRight, Store, Sprout, Info } from "lucide-react"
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
import { useOperationsStore } from "@/lib/operations-store"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { useAuthStore } from "@/lib/store"
import { can } from "@/lib/permissions"
import { formatDate } from "@/lib/format"

export default function TransfersPage() {
  return (
    <AuthGate permission="farm.transfers.workflow">
      <TransfersContent />
    </AuthGate>
  )
}

function TransfersContent() {
  const { transfers, transferFeedFromBoutique } = useOperationsStore()
  const { products } = useBoutiqueStore()
  const { user } = useAuthStore()
  const role = user?.role
  const canCreateFeedTransfer = can(role, "farm.feed")

  const [feedOpen, setFeedOpen] = useState(false)
  const [feedForm, setFeedForm] = useState({ productId: "", quantity: "" })
  const [feedError, setFeedError] = useState("")

  const feedProducts = products.filter((p) =>
    p.category === "Animal Feed" || p.name.toLowerCase().includes("feed") || p.name.toLowerCase().includes("mash") || p.name.toLowerCase().includes("bran")
  )

  const eggTransfers = transfers.filter((t) => t.productType === "eggs")
  const feedTransfers = transfers.filter((t) => t.productType === "feed")

  function handleFeedTransfer() {
    setFeedError("")
    try {
      const transfer = transferFeedFromBoutique({
        boutiqueProductId: feedForm.productId,
        quantity: feedForm.quantity,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Feed transferred to farm", {
        description: `${transfer.reference} · ${transfer.quantity} ${transfer.unit} · Internal (not revenue)`,
      })
      setFeedForm({ productId: "", quantity: "" })
      setFeedOpen(false)
    } catch (err) {
      setFeedError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Internal Transfers"
        subtitle="Farm ↔ Boutique internal movements — never counted as external revenue"
      />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="flex items-start gap-3 pt-4 text-sm">
            <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Internal transfers are not revenue (BR-007)</p>
              <p className="text-muted-foreground">
                Moving eggs or feed between farm and boutique updates inventory on both sides but does not create sales revenue. Only external sales (boutique sales and direct farm sales) count toward revenue.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          {canCreateFeedTransfer && (
            <Button onClick={() => setFeedOpen(true)}>
              <Plus className="mr-1.5 h-4 w-4" /> New feed transfer (boutique → farm)
            </Button>
          )}
        </div>

        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All ({transfers.length})</TabsTrigger>
            <TabsTrigger value="eggs">Eggs ({eggTransfers.length})</TabsTrigger>
            <TabsTrigger value="feed">Feed ({feedTransfers.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-4">
            <TransfersTable transfers={transfers} />
          </TabsContent>
          <TabsContent value="eggs" className="mt-4">
            <TransfersTable transfers={eggTransfers} />
          </TabsContent>
          <TabsContent value="feed" className="mt-4">
            <TransfersTable transfers={feedTransfers} />
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={feedOpen} onOpenChange={setFeedOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transfer feed from boutique to farm</DialogTitle>
            <DialogDescription>
              FR-090 · BR-007 — deducts boutique stock and adds to farm feed inventory. Not revenue.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Boutique feed product</Label>
              <Select
                value={feedForm.productId}
                onValueChange={(v) => setFeedForm({ ...feedForm, productId: v })}
              >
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
                value={feedForm.quantity}
                onChange={(e) => setFeedForm({ ...feedForm, quantity: e.target.value })}
              />
            </div>
            {feedError && <p className="text-sm text-destructive">{feedError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFeedOpen(false)}>Cancel</Button>
            <Button onClick={handleFeedTransfer} disabled={!feedForm.productId || !feedForm.quantity}>
              Transfer to farm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function TransfersTable({ transfers }) {
  if (transfers.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          No transfers recorded.
        </CardContent>
      </Card>
    )
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ArrowLeftRight className="h-4 w-4" /> Transfer History
        </CardTitle>
        <CardDescription>FR-096 – FR-100</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Reference</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Direction</TableHead>
              <TableHead>Product</TableHead>
              <TableHead className="text-right">Quantity</TableHead>
              <TableHead>Revenue</TableHead>
              <TableHead>Recorded by</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transfers.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{t.reference}</TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDate(t.date)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-xs">
                    {t.sourceLocation === "Farm" ? (
                      <Sprout className="h-3 w-3 text-primary" />
                    ) : (
                      <Store className="h-3 w-3 text-primary" />
                    )}
                    <span>{t.sourceLocation}</span>
                    <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    <span className="font-medium">{t.destinationLocation}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="text-sm">{t.productName}</p>
                    {t.eggBatchReference && (
                      <p className="text-[11px] text-muted-foreground">
                        Batch {t.eggBatchReference}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {t.quantity} {t.unit}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className="bg-muted text-muted-foreground"
                  >
                    Not revenue (BR-007)
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {t.recordedBy}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}