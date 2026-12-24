"use client"

import { Bird, PiggyBank, HeartPulse, Baby } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useFarmStore } from "@/lib/farm-store"

export default function LivestockReportPage() {
  return (
    <AuthGate permission="reports.view">
      <LivestockReportContent />
    </AuthGate>
  )
}

function LivestockReportContent() {
  const { henGroups, pigs, healthRecords, pregnancies, farrowings } = useFarmStore()

  const totalHens = henGroups.reduce((s, g) => s + g.currentQuantity, 0)
  const activePregnancies = pregnancies.filter((p) => p.status === "Pregnant").length
  const underTreatment = healthRecords.filter((h) => h.recoveryStatus === "Under treatment").length

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Livestock Report" subtitle="Hen groups, pig population, health, and reproduction" />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">Hens</p>
              <Bird className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{totalHens}</p>
          </Card>
          <Card className="p-5">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">Registered Pigs</p>
              <PiggyBank className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{pigs.length}</p>
          </Card>
          <Card className="p-5">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">Pregnancies</p>
              <Baby className="h-4 w-4 text-violet-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{activePregnancies}</p>
            <p className="text-xs text-muted-foreground">{farrowings.length} farrowings</p>
          </Card>
          <Card className="p-5">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">Under Treatment</p>
              <HeartPulse className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{underTreatment}</p>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Hen Group Summary</CardTitle>
            <CardDescription>FR-061 Â· FR-062 Â· FR-125</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Initial</TableHead>
                  <TableHead className="text-right">Additions</TableHead>
                  <TableHead className="text-right">Deaths</TableHead>
                  <TableHead className="text-right">Current</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {henGroups.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell className="font-medium">{g.reference}</TableCell>
                    <TableCell>{g.name}</TableCell>
                    <TableCell><Badge variant="secondary">{g.status}</Badge></TableCell>
                    <TableCell className="text-right">{g.initialQuantity}</TableCell>
                    <TableCell className="text-right text-emerald-600">
                      +{g.additions.reduce((s, a) => s + a.quantity, 0)}
                    </TableCell>
                    <TableCell className="text-right text-destructive">
                      -{g.deaths.reduce((s, d) => s + d.quantity, 0)}
                    </TableCell>
                    <TableCell className="text-right font-bold">{g.currentQuantity}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Individual Pig Status Summary</CardTitle>
            <CardDescription>FR-073 Â· FR-074</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tag</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Breed</TableHead>
                  <TableHead>Sex</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pigs.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.tag}</TableCell>
                    <TableCell>{p.name || "â€”"}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{p.breed || "â€”"}</TableCell>
                    <TableCell className="text-xs">{p.sex}</TableCell>
                    <TableCell><Badge variant="secondary">{p.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}