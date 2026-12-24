// src/app/(dashboard)/farm/health/page.jsx
"use client"

import Link from "next/link"
import { HeartPulse } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useFarmStore } from "@/lib/farm-store"
import { formatRWF } from "@/lib/format"

export default function HealthRecordsPage() {
  return (
    <AuthGate permission="farm.health">
      <HealthRecordsContent />
    </AuthGate>
  )
}

function HealthRecordsContent() {
  const { healthRecords } = useFarmStore()

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Health Records" subtitle="Pig health incidents and treatments" />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-amber-500" /> Farm Health Log
            </CardTitle>
            <CardDescription>FR-075 â€“ FR-079</CardDescription>
          </CardHeader>
          <CardContent>
            {healthRecords.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No health records yet.
              </p>
            ) : (
              <div className="space-y-3">
                {healthRecords.map((r) => (
                  <div key={r.id} className="rounded-lg border p-4 text-sm space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{r.pigTag} Â· {r.symptoms}</p>
                        <p className="text-xs text-muted-foreground">
                          {r.date} Â· Recorded by {r.recordedBy || "â€”"}
                        </p>
                      </div>
                      <Badge variant="secondary">{r.recoveryStatus}</Badge>
                    </div>
                    {r.treatment && (
                      <p className="text-xs text-muted-foreground">
                        Treatment: {r.treatment}
                        {r.medication ? ` (${r.medication})` : ""}
                      </p>
                    )}
                    {r.vetVisitCost > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Vet visit: {formatRWF(r.vetVisitCost)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}