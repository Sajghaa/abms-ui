"use client"

import Link from "next/link"
import { FileBarChart, ArrowRight, Receipt, Boxes, Bird, Egg, TrendingUp } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const REPORTS = [
  { href: "/reports/sales", title: "Sales Reports", desc: "Boutique & farm sales trends, top products, payment mix", icon: Receipt },
  { href: "/reports/inventory", title: "Inventory Reports", desc: "Stock valuation, low stock, movement summary", icon: Boxes },
  { href: "/reports/livestock", title: "Livestock Reports", desc: "Hen population, pig status, health & reproduction", icon: Bird },
  { href: "/reports/eggs", title: "Egg Production Reports", desc: "Batches, distribution, damaged and remaining eggs", icon: Egg },
  { href: "/reports/financial", title: "Financial Reports", desc: "Revenue, expenses, profit and cash flow", icon: TrendingUp },
]

export default function ReportsHubPage() {
  return (
    <AuthGate permission="reports.view">
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar title="Reports Hub" subtitle="Consolidated reporting across boutique and farm" />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {REPORTS.map((r) => {
              const Icon = r.icon
              return (
                <Card key={r.href} className="flex flex-col justify-between">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Icon className="h-4 w-4 text-primary" /> {r.title}
                    </CardTitle>
                    <CardDescription>{r.desc}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button asChild variant="outline" size="sm" className="w-full justify-between">
                      <Link href={r.href}>
                        Open report <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </main>
      </div>
    </AuthGate>
  )
}