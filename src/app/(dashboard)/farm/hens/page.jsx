// src/app/(dashboard)/farm/hens/page.jsx
"use client"

import { useState } from "react"
import { Bird, Plus, Skull, ArrowUpCircle } from "lucide-react"
import { toast } from "sonner"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { useFarmStore } from "@/lib/farm-store"
import { useAuthStore } from "@/lib/store"

export default function HenGroupsPage() {
  return (
    <AuthGate permission="farm.hens">
      <HenGroupsContent />
    </AuthGate>
  )
}

function HenGroupsContent() {
  const { henGroups, addHenGroup, recordHenAddition, recordHenDeath } = useFarmStore()
  const { user } = useAuthStore()

  const [addGroupOpen, setAddGroupOpen] = useState(false)
  const [newGroup, setNewGroup] = useState({ reference: "", name: "", initialQuantity: "", status: "Growing" })
  const [groupError, setGroupError] = useState("")

  const [selectedGroup, setSelectedGroup] = useState(null)
  const [actionType, setActionType] = useState(null) // "addition" | "death"
  const [qty, setQty] = useState("")
  const [note, setNote] = useState("")
  const [actionError, setActionError] = useState("")

  function handleAddGroup() {
    setGroupError("")
    try {
      addHenGroup(newGroup)
      toast.success("Hen group created", { description: `${newGroup.reference} â€” ${newGroup.name}` })
      setNewGroup({ reference: "", name: "", initialQuantity: "", status: "Growing" })
      setAddGroupOpen(false)
    } catch (err) {
      setGroupError(err.message)
    }
  }

  function openAction(group, type) {
    setSelectedGroup(group)
    setActionType(type)
    setQty("")
    setNote("")
    setActionError("")
  }

  function handleAction() {
    setActionError("")
    try {
      if (actionType === "addition") {
        recordHenAddition({
          groupId: selectedGroup.id,
          quantity: qty,
          note,
          recordedBy: user?.name || "Unknown",
        })
        toast.success(`Added ${qty} hens to ${selectedGroup.reference}`)
      } else {
        recordHenDeath({
          groupId: selectedGroup.id,
          quantity: qty,
          cause: note,
          recordedBy: user?.name || "Unknown",
        })
        toast.success(`Recorded ${qty} death(s) in ${selectedGroup.reference}`)
      }
      setSelectedGroup(null)
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Hen Groups" subtitle="Group-level hen management and population history" />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex justify-end">
          <Button onClick={() => setAddGroupOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> New Hen Group
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {henGroups.map((g) => (
            <Card key={g.id}>
              <CardHeader className="flex flex-row items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Bird className="h-4 w-4 text-primary" /> {g.reference} Â· {g.name}
                  </CardTitle>
                  <CardDescription>Started with {g.initialQuantity} hens</CardDescription>
                </div>
                <Badge variant="secondary">{g.status}</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Current</p>
                    <p className="text-xl font-bold">{g.currentQuantity}</p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Additions</p>
                    <p className="text-xl font-bold">
                      {g.additions.reduce((s, a) => s + a.quantity, 0)}
                    </p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Deaths</p>
                    <p className="text-xl font-bold text-destructive">
                      {g.deaths.reduce((s, d) => s + d.quantity, 0)}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openAction(g, "addition")}>
                    <ArrowUpCircle className="mr-1.5 h-3.5 w-3.5" /> Add hens
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openAction(g, "death")}>
                    <Skull className="mr-1.5 h-3.5 w-3.5" /> Record death
                  </Button>
                </div>

                {(g.additions.length > 0 || g.deaths.length > 0) && (
                  <div className="rounded-lg bg-muted/50 p-3 text-xs space-y-1">
                    {g.additions.slice(0, 3).map((a) => (
                      <div key={a.id} className="flex justify-between">
                        <span className="text-muted-foreground">+{a.quantity} Â· {a.date}</span>
                        <span>{a.note || "Addition"}</span>
                      </div>
                    ))}
                    {g.deaths.slice(0, 3).map((d) => (
                      <div key={d.id} className="flex justify-between text-destructive">
                        <span>-{d.quantity} Â· {d.date}</span>
                        <span>{d.cause || "Death"}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      {/* New Group Dialog */}
      <Dialog open={addGroupOpen} onOpenChange={setAddGroupOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Hen Group</DialogTitle>
            <DialogDescription>FR-056 Â· FR-057 Â· FR-058</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Reference</Label>
              <Input
                placeholder="e.g. HG-003"
                value={newGroup.reference}
                onChange={(e) => setNewGroup({ ...newGroup, reference: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                placeholder="e.g. East Coop Flock"
                value={newGroup.name}
                onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Initial quantity</Label>
                <Input
                  type="number"
                  value={newGroup.initialQuantity}
                  onChange={(e) => setNewGroup({ ...newGroup, initialQuantity: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={newGroup.status}
                  onValueChange={(v) => setNewGroup({ ...newGroup, status: v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Laying">Laying</SelectItem>
                    <SelectItem value="Growing">Growing</SelectItem>
                    <SelectItem value="Resting">Resting</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {groupError && <p className="text-sm text-destructive">{groupError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddGroupOpen(false)}>Cancel</Button>
            <Button onClick={handleAddGroup} disabled={!newGroup.reference || !newGroup.name || !newGroup.initialQuantity}>
              Create group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Addition / Death Dialog */}
      <Dialog open={!!selectedGroup} onOpenChange={(o) => !o && setSelectedGroup(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === "addition" ? "Add hens" : "Record deaths"} â€” {selectedGroup?.reference}
            </DialogTitle>
            <DialogDescription>
              Current population: {selectedGroup?.currentQuantity} hens
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>{actionType === "addition" ? "Note (optional)" : "Cause / note"}</Label>
              <Input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={actionType === "addition" ? "e.g. New pullets acquired" : "e.g. Disease outbreak"}
              />
            </div>
            {actionError && <p className="text-sm text-destructive">{actionError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedGroup(null)}>Cancel</Button>
            <Button onClick={handleAction} disabled={!qty}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}