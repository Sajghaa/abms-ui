// src/app/(dashboard)/farm/pigs/page.jsx
"use client"

import { useState } from "react"
import Link from "next/link"
import { PiggyBank, Plus, Search } from "lucide-react"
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
import { useFarmStore } from "@/lib/farm-store"

const STATUS_STYLES = {
  Healthy: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  Sick: "bg-destructive/15 text-destructive",
  "Under treatment": "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  Pregnant: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  Recovering: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  Sold: "bg-muted text-muted-foreground",
  Deceased: "bg-muted text-muted-foreground",
}

export default function IndividualPigsPage() {
  return (
    <AuthGate permission="farm.pigs">
      <IndividualPigsContent />
    </AuthGate>
  )
}

function IndividualPigsContent() {
  const { pigs, pigGroups, registerPig } = useFarmStore()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    tag: "",
    name: "",
    groupId: "",
    breed: "",
    sex: "FEMALE",
    dob: "",
    source: "",
    purchaseCost: "",
  })
  const [error, setError] = useState("")

  const filtered = pigs.filter((p) => {
    if (!query) return true
    const q = query.toLowerCase()
    return (
      p.tag.toLowerCase().includes(q) ||
      (p.name || "").toLowerCase().includes(q) ||
      (p.breed || "").toLowerCase().includes(q)
    )
  })

  function handleRegister() {
    setError("")
    try {
      registerPig({ ...form, groupId: form.groupId || null })
      toast.success("Pig registered", { description: form.tag })
      setForm({ tag: "", name: "", groupId: "", breed: "", sex: "FEMALE", dob: "", source: "", purchaseCost: "" })
      setOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Individual Pigs" subtitle="Profiles, status, and group assignment" />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tag, name, breed..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> Register Pig
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PiggyBank className="h-4 w-4" /> Pig Registry
            </CardTitle>
            <CardDescription>FR-068 â€“ FR-074</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tag</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Group</TableHead>
                  <TableHead>Breed</TableHead>
                  <TableHead>Sex</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => {
                  const group = pigGroups.find((g) => g.id === p.groupId)
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.tag}</TableCell>
                      <TableCell>{p.name || "â€”"}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {group ? `${group.reference} Â· ${group.name}` : "Unassigned"}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">{p.breed || "â€”"}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">{p.sex}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={STATUS_STYLES[p.status] || ""}>
                          {p.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/farm/pigs/${p.id}`}>Open profile</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                      No pigs found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Register Individual Pig</DialogTitle>
            <DialogDescription>FR-068 â€“ FR-072</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Identification number *</Label>
                <Input
                  placeholder="e.g. PIG-050"
                  value={form.tag}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Name / label</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Group</Label>
                <Select
                  value={form.groupId}
                  onValueChange={(v) => setForm({ ...form, groupId: v })}
                >
                  <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                  <SelectContent>
                    {pigGroups.map((g) => (
                      <SelectItem key={g.id} value={g.id}>
                        {g.reference} Â· {g.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Sex *</Label>
                <Select
                  value={form.sex}
                  onValueChange={(v) => setForm({ ...form, sex: v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="MALE">Male</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Breed</Label>
                <Input
                  value={form.breed}
                  onChange={(e) => setForm({ ...form, breed: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Date of birth / acquisition</Label>
                <Input
                  type="date"
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Acquisition source</Label>
                <Input
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  placeholder="e.g. Bred on farm / Purchased"
                />
              </div>
              <div className="space-y-2">
                <Label>Purchase cost (RWF)</Label>
                <Input
                  type="number"
                  value={form.purchaseCost}
                  onChange={(e) => setForm({ ...form, purchaseCost: e.target.value })}
                />
              </div>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleRegister} disabled={!form.tag}>Register</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}