// src/app/(dashboard)/boutique/page.jsx
"use client"

import Link from "next/link"
import { Receipt, CreditCard, Package, AlertTriangle, ArrowRight } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Bar, BarChart, XAxis } from "recharts"
import { useBoutiqueStore } from "@/lib/boutique-store"
import { formatRWF } from "@/lib/format"

const chartConfig = {
  total: { label: "Sales (RWF)", color: "var(--chart-1)" },
}

export default function BoutiqueOverviewPage() {
  return (
    <AuthGate permission="boutique.overview">
      <BoutiqueOverviewContent />
    </AuthGate>
  )
}

function BoutiqueOverviewContent() {
  const { sales, products, customers } = useBoutiqueStore()

  const totalSales = sales.reduce((s, x) => s + x.total, 0)
  const totalCredit = customers.reduce((s, c) => s + c.outstandingBalance, 0)
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel)
  const outOfStock = products.filter((p) => p.stock === 0)

  // Group sales by weekday for a compact trend view
  const dayMap = {}
  sales.forEach((s) => {
    const key = new Date(s.createdAt).toLocaleDateString("en-RW", { weekday: "short" })
    dayMap[key] = (dayMap[key] || 0) + s.total
  })
  const chartData = Object.entries(dayMap).map(([day, total]) => ({ day, total }))

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Boutique Overview" subtitle="Shop operations snapshot" />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Total Sales</p>
              <Receipt className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatRWF(totalSales)}</p>
            <p className="text-xs text-muted-foreground mt-1">{sales.length} recorded sales</p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Customer Receivables</p>
              <CreditCard className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatRWF(totalCredit)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {customers.filter((c) => c.outstandingBalance > 0).length} customers with debt
            </p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Low Stock</p>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {lowStock.length}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Below reorder threshold</p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Products</p>
              <Package className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{products.length}</p>
            <p className="text-xs text-muted-foreground mt-1">{outOfStock.length} out of stock</p>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Sales by Day</CardTitle>
              <CardDescription>Recorded sales grouped by weekday</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ChartContainer config={chartConfig} className="h-[260px] w-full">
                  <BarChart data={chartData}>
                    <XAxis dataKey="day" tickLine={false} axisLine={false} />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          indicator="dot"
                          formatter={(v) => formatRWF(v)}
                        />
                      }
                    />
                    <Bar dataKey="total" fill="var(--color-total)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              ) : (
                <div className="h-[260px] flex items-center justify-center text-sm text-muted-foreground">
                  No sales yet. Record your first sale.
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common boutique tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild className="w-full justify-between">
                <Link href="/boutique/sales">
                  Record a sale <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/boutique/inventory">
                  View inventory <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/boutique/customers">
                  Manage customers <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link href="/boutique/products">
                  Products <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {lowStock.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" /> Low Stock Notifications
              </CardTitle>
              <CardDescription>FR-018 — items below reorder threshold</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y">
                {lowStock.map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.stock} {p.unit} remaining · reorder at {p.reorderLevel}
                      </p>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-amber-500/15 text-amber-700 dark:text-amber-400"
                    >
                      Low
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}