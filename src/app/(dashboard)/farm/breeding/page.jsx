// src/app/(dashboard)/farm/breeding/page.jsx
"use client"

import { Baby, CalendarHeart } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useFarmStore } from "@/lib/farm-store"

export default function BreedingPage() {
  return (
    <AuthGate permission="farm.breeding">
      <BreedingContent />
    </AuthGate>
  )
}

function BreedingContent() {
  const { pregnancies, farrowings } = useFarmStore()

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Breeding & Pregnancy" subtitle="Reproductive management across sows" />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarHeart className="h-4 w-4 text-violet-500" /> Pregnancy Records
              </CardTitle>
              <CardDescription>FR-080 â€“ FR-083</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {pregnancies.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No pregnancy records.
                </p>
              ) : (
                pregnancies.map((p) => (
                  <div key={p.id} className="rounded-lg border p-4 text-sm space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{p.pigTag}</p>
                      <Badge variant="secondary">{p.status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Breeding: {p.breedingDate || "â€”"} Â· Confirmed: {p.confirmationDate || "â€”"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Expected farrowing: {p.expectedFarrowingDate || "â€”"}
                    </p>
                    {p.notes && <p className="text-xs">{p.notes}</p>}
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Baby className="h-4 w-4 text-primary" /> Farrowing Records
              </CardTitle>
              <CardDescription>FR-084 â€“ FR-087</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {farrowings.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No farrowing records.
                </p>
              ) : (
                farrowings.map((f) => (
                  <div key={f.id} className="rounded-lg border p-4 text-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{f.pigTag}</p>
                      <Badge variant="secondary">{f.farrowingDate}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="rounded border p-2">
                        <p className="text-muted-foreground">Born</p>
                        <p className="font-bold">{f.born}</p>
                      </div>
                      <div className="rounded border p-2">
                        <p className="text-muted-foreground">Surviving</p>
                        <p className="font-bold text-emerald-600">{f.surviving}</p>
                      </div>
                      <div className="rounded border p-2">
                        <p className="text-muted-foreground">Stillborn</p>
                        <p className="font-bold text-destructive">{f.stillborn}</p>
                      </div>
                    </div>
                    {f.notes && <p className="text-xs">{f.notes}</p>}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}