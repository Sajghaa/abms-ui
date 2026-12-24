// src/app/(dashboard)/farm/pig-groups/page.jsx
"use client"

import { useState } from "react"
import Link from "next/link"
import { PiggyBank, Plus, ArrowRight } from "lucide-react"
import { toast } from "sonner"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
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
import { useFarmStore } from "@/lib/farm-store"

export default function PigGroupsPage() {
  return (
    <AuthGate permission="farm.pigs">
      <PigGroupsContent />
    </AuthGate>
  )
}

function PigGroupsContent() {
  const { pigGroups, pigs, addPigGroup } = useFarmStore()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ reference: "", name: "", description: "" })
  const [error, setError] = useState("")

  function handleAdd() {
    setError("")
    try {
      addPigGroup(form)
      toast.success("Pig group created", { description: form.reference })
      setForm({ reference: "", name: "", description: "" })
      setOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Pig Groups" subtitle="Cohorts and pen population" />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex justify-end">
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> New Pig Group
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pigGroups.map((g) => {
            const members = pigs.filter((p) => p.groupId === g.id)
            const active = members.filter((p) => !["Sold", "Deceased"].includes(p.status))
            return (
              <Card key={g.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PiggyBank className="h-4 w-4 text-primary" /> {g.reference}
                  </CardTitle>
                  <CardDescription>{g.name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs text-muted-foreground">{g.description}</p>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-lg border p-3">
                      <p className="text-xs text-muted-foreground">Current population</p>
                      <p className="text-xl font-bold">{active.length}</p>
                    </div>
                    <div className="rounded-lg border p-3">
                      <p className="text-xs text-muted-foreground">Total records</p>
                      <p className="text-xl font-bold">{members.length}</p>
                    </div>
                  </div>
                  <Button asChild variant="outline" size="sm" className="w-full justify-between">
                    <Link href={`/farm/pigs?group=${g.id}`}>
                      View pigs in group <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Pig Group</DialogTitle>
            <DialogDescription>FR-063 Â· FR-064</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Reference</Label>
              <Input
                placeholder="e.g. PG-003"
                value={form.reference}
                onChange={(e) => setForm({ ...form, reference: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                placeholder="e.g. Finisher Pen B"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Description (optional)</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!form.reference || !form.name}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}