// src/app/(dashboard)/farm/page.jsx
"use client"

import Link from "next/link"
import {
  Bird,
  PiggyBank,
  HeartPulse,
  Baby,
  ArrowRight,
  Egg,
  Wheat,
  ArrowLeftRight,
} from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useFarmStore } from "@/lib/farm-store"

export default function FarmOverviewPage() {
  return (
    <AuthGate permission="farm.overview">
      <FarmOverviewContent />
    </AuthGate>
  )
}

function FarmOverviewContent() {
  const { henGroups, pigGroups, pigs, healthRecords, pregnancies, farrowings } = useFarmStore()

  const totalHens = henGroups.reduce((s, g) => s + g.currentQuantity, 0)
  const activeHealth = healthRecords.filter((h) => h.recoveryStatus === "Under treatment").length
  const activePregnancies = pregnancies.filter((p) => p.status === "Pregnant").length
  const statusCounts = pigs.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1
    return acc
  }, {})

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Farm Overview" subtitle="Livestock population and farm health snapshot" />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Hens</p>
              <Bird className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{totalHens}</p>
            <p className="text-xs text-muted-foreground mt-1">{henGroups.length} groups</p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Pigs</p>
              <PiggyBank className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{pigs.length}</p>
            <p className="text-xs text-muted-foreground mt-1">{pigGroups.length} groups</p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Pregnancies</p>
              <Baby className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{activePregnancies}</p>
            <p className="text-xs text-muted-foreground mt-1">{farrowings.length} farrowings recorded</p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Active Health Cases</p>
              <HeartPulse className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{activeHealth}</p>
            <p className="text-xs text-muted-foreground mt-1">{healthRecords.length} total records</p>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Pig Status Distribution</CardTitle>
              <CardDescription>Current status across all registered pigs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Object.entries(statusCounts).map(([status, count]) => (
                  <div key={status} className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">{status}</p>
                    <p className="text-xl font-bold mt-1">{count}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Module Shortcuts</CardTitle>
              <CardDescription>Jump to farm modules</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/farm/hens">
                  Hen Groups <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/farm/pig-groups">
                  Pig Groups <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/farm/pigs">
                  Individual Pigs <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/farm/health">
                  Health Records <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/farm/breeding">
                  Breeding & Pregnancy <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/farm/eggs">
                  Egg Production <Egg className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/farm/feed">
                  Feed Management <Wheat className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/farm/transfers">
                  Transfers <ArrowLeftRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}