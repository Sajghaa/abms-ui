// src/app/(dashboard)/farm/pigs/[id]/page.jsx
"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  HeartPulse,
  Baby,
  Plus,
  PiggyBank,
  Calendar,
  Scale,
  ShieldAlert,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { Separator } from "@/components/ui/separator"
import { useFarmStore } from "@/lib/farm-store"
import { useAuthStore } from "@/lib/store"
import { formatRWF, formatDate } from "@/lib/format"

const PIG_STATUSES = [
  "Healthy",
  "Sick",
  "Under treatment",
  "Recovering",
  "Pregnant",
  "Sold",
  "Deceased",
]

const STATUS_STYLES = {
  Healthy: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  Sick: "bg-destructive/15 text-destructive",
  "Under treatment": "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  Pregnant: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  Recovering: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  Sold: "bg-muted text-muted-foreground",
  Deceased: "bg-muted text-muted-foreground",
}

export default function PigProfilePage() {
  return (
    <AuthGate permission="farm.pigs">
      <PigProfileContent />
    </AuthGate>
  )
}

function PigProfileContent() {
  const params = useParams()
  const router = useRouter()
  const pigId = params.id
  const { user } = useAuthStore()
  const {
    pigs,
    pigGroups,
    healthRecords,
    pregnancies,
    farrowings,
    updatePigStatus,
    addHealthRecord,
    recordPregnancy,
    recordFarrowing,
  } = useFarmStore()

  const pig = pigs.find((p) => p.id === pigId)

  const [statusOpen, setStatusOpen] = useState(false)
  const [newStatus, setNewStatus] = useState("")
  const [statusNote, setStatusNote] = useState("")
  const [statusError, setStatusError] = useState("")

  const [healthOpen, setHealthOpen] = useState(false)
  const [healthForm, setHealthForm] = useState({
    date: "",
    symptoms: "",
    notes: "",
    treatment: "",
    medication: "",
    treatmentDate: "",
    recoveryStatus: "Under treatment",
    vetVisitCost: "",
  })
  const [healthError, setHealthError] = useState("")

  const [pregOpen, setPregOpen] = useState(false)
  const [pregForm, setPregForm] = useState({
    breedingDate: "",
    confirmationDate: "",
    expectedFarrowingDate: "",
    notes: "",
  })
  const [pregError, setPregError] = useState("")

  const [farOpen, setFarOpen] = useState(false)
  const [farForm, setFarForm] = useState({
    farrowingDate: "",
    born: "",
    surviving: "",
    stillborn: "",
    notes: "",
  })
  const [farError, setFarError] = useState("")

  if (!pig) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar title="Pig Profile" subtitle="Not found" />
        <main className="p-6">
          <Card className="p-8 text-center space-y-3">
            <p className="text-muted-foreground">Pig record not found.</p>
            <Button asChild variant="outline">
              <Link href="/farm/pigs">Back to pigs</Link>
            </Button>
          </Card>
        </main>
      </div>
    )
  }

  const group = pigGroups.find((g) => g.id === pig.groupId)
  const pigHealth = healthRecords.filter((h) => h.pigId === pig.id)
  const pigPregnancies = pregnancies.filter((p) => p.pigId === pig.id)
  const pigFarrowings = farrowings.filter((f) => f.pigId === pig.id)

  function handleStatusUpdate() {
    setStatusError("")
    try {
      updatePigStatus({
        pigId: pig.id,
        status: newStatus,
        note: statusNote,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Status updated", { description: `${pig.tag} â†’ ${newStatus}` })
      setStatusOpen(false)
      setNewStatus("")
      setStatusNote("")
    } catch (err) {
      setStatusError(err.message)
    }
  }

  function handleAddHealth() {
    setHealthError("")
    try {
      addHealthRecord({
        pigId: pig.id,
        ...healthForm,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Health record added")
      setHealthOpen(false)
      setHealthForm({
        date: "",
        symptoms: "",
        notes: "",
        treatment: "",
        medication: "",
        treatmentDate: "",
        recoveryStatus: "Under treatment",
        vetVisitCost: "",
      })
    } catch (err) {
      setHealthError(err.message)
    }
  }

  function handleRecordPregnancy() {
    setPregError("")
    try {
      recordPregnancy({ pigId: pig.id, ...pregForm })
      toast.success("Pregnancy record saved")
      setPregOpen(false)
      setPregForm({ breedingDate: "", confirmationDate: "", expectedFarrowingDate: "", notes: "" })
    } catch (err) {
      setPregError(err.message)
    }
  }

  function handleRecordFarrowing() {
    setFarError("")
    try {
      recordFarrowing({
        pigId: pig.id,
        ...farForm,
        recordedBy: user?.name || "Unknown",
      })
      toast.success("Farrowing recorded")
      setFarOpen(false)
      setFarForm({ farrowingDate: "", born: "", surviving: "", stillborn: "", notes: "" })
    } catch (err) {
      setFarError(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title={`${pig.tag}${pig.name ? ` Â· ${pig.name}` : ""}`}
        subtitle={group ? `${group.reference} Â· ${group.name}` : "Unassigned group"}
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
          </Button>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className={STATUS_STYLES[pig.status] || ""}>
              {pig.status}
            </Badge>
            <Button size="sm" onClick={() => { setNewStatus(pig.status); setStatusOpen(true) }}>
              Update status
            </Button>
          </div>
        </div>

        <Tabs defaultValue="profile">
          <TabsList>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="health">
              Health {pigHealth.length > 0 && `(${pigHealth.length})`}
            </TabsTrigger>
            <TabsTrigger value="reproduction">
              Reproduction {pigPregnancies.length + pigFarrowings.length > 0 && `(${pigPregnancies.length + pigFarrowings.length})`}
            </TabsTrigger>
          </TabsList>

          {/* PROFILE TAB */}
          <TabsContent value="profile" className="space-y-4 mt-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PiggyBank className="h-4 w-4" /> Identity
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <InfoRow label="Identification" value={pig.tag} />
                  <InfoRow label="Name / label" value={pig.name || "â€”"} />
                  <InfoRow label="Breed" value={pig.breed || "â€”"} />
                  <InfoRow label="Sex" value={pig.sex} />
                  <InfoRow label="Date of birth" value={pig.dob || "â€”"} />
                  <InfoRow label="Group" value={group ? `${group.reference} Â· ${group.name}` : "Unassigned"} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" /> Acquisition
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <InfoRow label="Source" value={pig.source || "â€”"} />
                  <InfoRow label="Purchase cost" value={pig.purchaseCost ? formatRWF(pig.purchaseCost) : "â€”"} />
                  <InfoRow label="Registered on" value={formatDate(pig.createdAt)} />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Status History</CardTitle>
                <CardDescription>BR-011 â€” history retained separately from current status</CardDescription>
              </CardHeader>
              <CardContent>
                {pig.statusHistory.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No status changes recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {pig.statusHistory.map((h) => (
                      <div key={h.id} className="flex items-start justify-between border-b pb-2 last:border-0 text-sm">
                        <div>
                          <p className="font-medium">
                            {h.from} â†’ {h.to}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {h.note || "No note"} Â· {h.recordedBy || "â€”"}
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground">{h.date}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {pig.weightLogs.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Scale className="h-4 w-4" /> Weight Records
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {pig.weightLogs.map((w, i) => (
                    <div key={i} className="flex justify-between">
                      <span className="text-muted-foreground">{w.date}</span>
                      <span className="font-medium">{w.weightKg} kg</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* HEALTH TAB */}
          <TabsContent value="health" className="space-y-4 mt-4">
            <div className="flex justify-end">
              <Button onClick={() => setHealthOpen(true)}>
                <Plus className="mr-1.5 h-4 w-4" /> Add health record
              </Button>
            </div>

            {pigHealth.length === 0 ? (
              <Card className="p-8 text-center text-sm text-muted-foreground">
                No health records for this pig yet.
              </Card>
            ) : (
              <div className="space-y-3">
                {pigHealth.map((r) => (
                  <Card key={r.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base flex items-center gap-2">
                            <HeartPulse className="h-4 w-4 text-amber-500" /> {r.symptoms}
                          </CardTitle>
                          <CardDescription>{r.date}</CardDescription>
                        </div>
                        <Badge variant="secondary">{r.recoveryStatus}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      {r.notes && <InfoRow label="Notes" value={r.notes} />}
                      {r.treatment && <InfoRow label="Treatment" value={r.treatment} />}
                      {r.medication && <InfoRow label="Medication" value={r.medication} />}
                      {r.treatmentDate && <InfoRow label="Treatment date" value={r.treatmentDate} />}
                      {r.vetVisitCost > 0 && (
                        <InfoRow label="Vet visit cost" value={formatRWF(r.vetVisitCost)} />
                      )}
                      <InfoRow label="Recorded by" value={r.recordedBy || "â€”"} />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* REPRODUCTION TAB */}
          <TabsContent value="reproduction" className="space-y-6 mt-4">
            {pig.sex !== "FEMALE" ? (
              <Card className="p-6 text-sm text-muted-foreground flex items-center gap-2">
                <ShieldAlert className="h-4 w-4" />
                Reproductive records are only available for female pigs (BR-012).
              </Card>
            ) : (
              <>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="outline" onClick={() => setPregOpen(true)}>
                    <Plus className="mr-1.5 h-4 w-4" /> Record breeding / pregnancy
                  </Button>
                  <Button onClick={() => setFarOpen(true)}>
                    <Plus className="mr-1.5 h-4 w-4" /> Record farrowing
                  </Button>
                </div>

                <div>
                  <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <Baby className="h-4 w-4" /> Pregnancy Records
                  </h3>
                  {pigPregnancies.length === 0 ? (
                    <Card className="p-6 text-sm text-muted-foreground">
                      No pregnancy records yet.
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {pigPregnancies.map((p) => (
                        <Card key={p.id}>
                          <CardContent className="pt-5 space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                              <p className="font-medium">Status: {p.status}</p>
                              <Badge variant="secondary">{p.status}</Badge>
                            </div>
                            <Separator />
                            <InfoRow label="Breeding date" value={p.breedingDate || "â€”"} />
                            <InfoRow label="Confirmation date" value={p.confirmationDate || "â€”"} />
                            <InfoRow label="Expected farrowing" value={p.expectedFarrowingDate || "â€”"} />
                            {p.notes && <InfoRow label="Notes" value={p.notes} />}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold mb-2">Farrowing History</h3>
                  {pigFarrowings.length === 0 ? (
                    <Card className="p-6 text-sm text-muted-foreground">
                      No farrowing records yet.
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {pigFarrowings.map((f) => (
                        <Card key={f.id}>
                          <CardContent className="pt-5 space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                              <p className="font-medium">Farrowed {f.farrowingDate}</p>
                              <Badge variant="secondary">
                                {f.surviving} / {f.born} survived
                              </Badge>
                            </div>
                            <Separator />
                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div className="rounded-lg border p-2">
                                <p className="text-xs text-muted-foreground">Born</p>
                                <p className="font-bold">{f.born}</p>
                              </div>
                              <div className="rounded-lg border p-2">
                                <p className="text-xs text-muted-foreground">Surviving</p>
                                <p className="font-bold text-emerald-600">{f.surviving}</p>
                              </div>
                              <div className="rounded-lg border p-2">
                                <p className="text-xs text-muted-foreground">Stillborn</p>
                                <p className="font-bold text-destructive">{f.stillborn}</p>
                              </div>
                            </div>
                            {f.notes && <InfoRow label="Observations" value={f.notes} />}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Status Change Dialog */}
      <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update status â€” {pig.tag}</DialogTitle>
            <DialogDescription>FR-073 Â· FR-074 Â· BR-011 Â· BR-012</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>New status</Label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PIG_STATUSES.map((s) => (
                    <SelectItem
                      key={s}
                      value={s}
                      disabled={s === "Pregnant" && pig.sex !== "FEMALE"}
                    >
                      {s}
                      {s === "Pregnant" && pig.sex !== "FEMALE" ? " (female only)" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Note (optional)</Label>
              <Input
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="e.g. Confirmed by vet"
              />
            </div>
            {statusError && <p className="text-sm text-destructive">{statusError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusOpen(false)}>Cancel</Button>
            <Button onClick={handleStatusUpdate} disabled={!newStatus || newStatus === pig.status}>
              Save status
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Health Record Dialog */}
      <Dialog open={healthOpen} onOpenChange={setHealthOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add health record â€” {pig.tag}</DialogTitle>
            <DialogDescription>FR-075 â€“ FR-079</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Date of observation</Label>
                <Input
                  type="date"
                  value={healthForm.date}
                  onChange={(e) => setHealthForm({ ...healthForm, date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Treatment date</Label>
                <Input
                  type="date"
                  value={healthForm.treatmentDate}
                  onChange={(e) => setHealthForm({ ...healthForm, treatmentDate: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Symptoms / observation *</Label>
              <Textarea
                value={healthForm.symptoms}
                onChange={(e) => setHealthForm({ ...healthForm, symptoms: e.target.value })}
                placeholder="e.g. Reduced appetite, coughing"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Treatment administered</Label>
                <Input
                  value={healthForm.treatment}
                  onChange={(e) => setHealthForm({ ...healthForm, treatment: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Medication</Label>
                <Input
                  value={healthForm.medication}
                  onChange={(e) => setHealthForm({ ...healthForm, medication: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Recovery status</Label>
                <Select
                  value={healthForm.recoveryStatus}
                  onValueChange={(v) => setHealthForm({ ...healthForm, recoveryStatus: v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Under treatment">Under treatment</SelectItem>
                    <SelectItem value="Recovering">Recovering</SelectItem>
                    <SelectItem value="Recovered">Recovered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Vet visit cost (RWF)</Label>
                <Input
                  type="number"
                  value={healthForm.vetVisitCost}
                  onChange={(e) => setHealthForm({ ...healthForm, vetVisitCost: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={healthForm.notes}
                onChange={(e) => setHealthForm({ ...healthForm, notes: e.target.value })}
              />
            </div>
            {healthError && <p className="text-sm text-destructive">{healthError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHealthOpen(false)}>Cancel</Button>
            <Button onClick={handleAddHealth} disabled={!healthForm.symptoms}>Save record</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pregnancy Dialog */}
      <Dialog open={pregOpen} onOpenChange={setPregOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record breeding / pregnancy â€” {pig.tag}</DialogTitle>
            <DialogDescription>FR-080 â€“ FR-083</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Breeding date</Label>
                <Input
                  type="date"
                  value={pregForm.breedingDate}
                  onChange={(e) => setPregForm({ ...pregForm, breedingDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Confirmation date</Label>
                <Input
                  type="date"
                  value={pregForm.confirmationDate}
                  onChange={(e) => setPregForm({ ...pregForm, confirmationDate: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Expected farrowing date</Label>
              <Input
                type="date"
                value={pregForm.expectedFarrowingDate}
                onChange={(e) => setPregForm({ ...pregForm, expectedFarrowingDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Observations</Label>
              <Textarea
                value={pregForm.notes}
                onChange={(e) => setPregForm({ ...pregForm, notes: e.target.value })}
              />
            </div>
            {pregError && <p className="text-sm text-destructive">{pregError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPregOpen(false)}>Cancel</Button>
            <Button onClick={handleRecordPregnancy}>Save pregnancy</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Farrowing Dialog */}
      <Dialog open={farOpen} onOpenChange={setFarOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record farrowing â€” {pig.tag}</DialogTitle>
            <DialogDescription>FR-084 â€“ FR-086</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Farrowing date</Label>
              <Input
                type="date"
                value={farForm.farrowingDate}
                onChange={(e) => setFarForm({ ...farForm, farrowingDate: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-2">
                <Label>Total born</Label>
                <Input
                  type="number"
                  value={farForm.born}
                  onChange={(e) => setFarForm({ ...farForm, born: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Surviving</Label>
                <Input
                  type="number"
                  value={farForm.surviving}
                  onChange={(e) => setFarForm({ ...farForm, surviving: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Stillborn</Label>
                <Input
                  type="number"
                  value={farForm.stillborn}
                  onChange={(e) => setFarForm({ ...farForm, stillborn: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Observations</Label>
              <Textarea
                value={farForm.notes}
                onChange={(e) => setFarForm({ ...farForm, notes: e.target.value })}
              />
            </div>
            {farError && <p className="text-sm text-destructive">{farError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFarOpen(false)}>Cancel</Button>
            <Button
              onClick={handleRecordFarrowing}
              disabled={!farForm.born || farForm.surviving === "" || farForm.stillborn === ""}
            >
              Save farrowing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  )
}