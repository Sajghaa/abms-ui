"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  TrendingUp,
  Store,
  Sprout,
  AlertTriangle,
  CreditCard,
  Egg,
  Bird,
  PiggyBank,
  Receipt,
  ArrowRight,
  Package,
} from "lucide-react"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts"
import { useAuthStore } from "@/lib/store"
import {
  ownerKpis,
  employeeKpis,
  monthlyRevenueData,
  eggProductionData,
  animalPopulation,
  alerts,
  recentTransactions,
  employeeRecentSales,
} from "@/lib/mock-data"
import { formatRWF, formatCompactRWF, formatDate } from "@/lib/format"

const revenueChartConfig = {
  boutique: { label: "Boutique", color: "var(--chart-1)" },
  farm: { label: "Farm", color: "var(--chart-2)" },
  expenses: { label: "Expenses", color: "var(--chart-4)" },
}

const eggChartConfig = {
  produced: { label: "Produced", color: "var(--chart-1)" },
  transferred: { label: "Transferred", color: "var(--chart-3)" },
  soldDirect: { label: "Sold Direct", color: "var(--chart-2)" },
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Dashboard" subtitle="Loading workspace..." />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="h-28 animate-pulse bg-muted/40" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2 h-[340px] animate-pulse bg-muted/40" />
          <Card className="h-[340px] animate-pulse bg-muted/40" />
        </div>
      </main>
    </div>
  )
}

export default function DashboardPage() {
  const router = useRouter()
  const { isAuthenticated, user, hasHydrated } = useAuthStore()

  useEffect(() => {
    if (hasHydrated && !isAuthenticated) {
      router.replace("/login")
    }
  }, [hasHydrated, isAuthenticated, router])

  // Never return null â€” render a skeleton so Next.js can validate the segment
  if (!hasHydrated || !isAuthenticated) {
    return <DashboardSkeleton />
  }

  const isOwner = user?.role === "OWNER"
  if (!isOwner) {
    return <EmployeeDashboard user={user} />
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Owner Dashboard"
        subtitle="Consolidated business performance Â· Boutique & Farm"
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        {/* KPI Row */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Total Revenue"
            value={formatRWF(ownerKpis.totalRevenue)}
            hint="External sales only Â· Transfers excluded"
            icon={TrendingUp}
            trend="+12.4% vs last month"
            trendUp
          />
          <KpiCard
            title="Estimated Operating Profit"
            value={formatRWF(ownerKpis.operatingProfit)}
            hint="Revenue âˆ’ COGS âˆ’ Operating expenses"
            icon={TrendingUp}
            trend="+8.1% vs last month"
            trendUp
          />
          <KpiCard
            title="Customer Receivables"
            value={formatRWF(ownerKpis.customerReceivables)}
            hint="Outstanding credit balances"
            icon={CreditCard}
            trend="3 overdue accounts"
            trendUp={false}
          />
          <KpiCard
            title="Low Stock Alerts"
            value={`${ownerKpis.lowStockCount} items`}
            hint="Below reorder threshold"
            icon={Package}
            trend="Review inventory"
            trendUp={false}
          />
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Revenue vs Expenses (RWF)</CardTitle>
              <CardDescription>
                Boutique + Farm external revenue Â· Internal transfers excluded
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={revenueChartConfig} className="h-[280px] w-full">
                <AreaChart data={monthlyRevenueData}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${v / 1000}K`}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        indicator="dot"
                        formatter={(value) => formatRWF(value)}
                      />
                    }
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Area
                    type="monotone"
                    dataKey="boutique"
                    stackId="1"
                    stroke="var(--color-boutique)"
                    fill="var(--color-boutique)"
                    fillOpacity={0.2}
                  />
                  <Area
                    type="monotone"
                    dataKey="farm"
                    stackId="1"
                    stroke="var(--color-farm)"
                    fill="var(--color-farm)"
                    fillOpacity={0.2}
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    stroke="var(--color-expenses)"
                    fill="var(--color-expenses)"
                    fillOpacity={0.1}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Location Split</CardTitle>
              <CardDescription>This month</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="flex items-center gap-2">
                    <Store className="h-4 w-4 text-[var(--chart-1)]" />
                    Boutique
                  </span>
                  <span className="font-semibold">
                    {formatCompactRWF(ownerKpis.boutiqueRevenue)}
                  </span>
                </div>
                <Progress value={65} className="h-2" />
              </div>
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="flex items-center gap-2">
                    <Sprout className="h-4 w-4 text-[var(--chart-2)]" />
                    Farm
                  </span>
                  <span className="font-semibold">
                    {formatCompactRWF(ownerKpis.farmRevenue)}
                  </span>
                </div>
                <Progress value={35} className="h-2" />
              </div>
              <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                Internal egg and feed transfers are recorded as inventory movements and do not
                inflate revenue (BR-007).
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Egg Production + Population + Alerts */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Egg className="h-4 w-4" /> Egg Production (7 days)
              </CardTitle>
              <CardDescription>Produced Â· Transferred Â· Sold directly</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={eggChartConfig} className="h-[220px] w-full">
                <BarChart data={eggProductionData}>
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                  <Bar dataKey="produced" fill="var(--color-produced)" radius={4} />
                  <Bar dataKey="transferred" fill="var(--color-transferred)" radius={4} />
                  <Bar dataKey="soldDirect" fill="var(--color-soldDirect)" radius={4} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PiggyBank className="h-4 w-4" /> Animal Population
              </CardTitle>
              <CardDescription>Hen groups & pig status summary</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Bird className="h-3.5 w-3.5" /> Hens
                  </div>
                  <p className="text-xl font-bold mt-1">
                    {animalPopulation.henGroups.reduce((s, g) => s + g.hens, 0)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {animalPopulation.henGroups.length} groups
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <PiggyBank className="h-3.5 w-3.5" /> Pigs
                  </div>
                  <p className="text-xl font-bold mt-1">
                    {animalPopulation.pigSummary.total}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {animalPopulation.pigSummary.pregnant} pregnant
                  </p>
                </div>
              </div>
              <div className="space-y-2 text-xs">
                <StatusRow
                  label="Healthy"
                  value={animalPopulation.pigSummary.healthy}
                  color="bg-emerald-500"
                />
                <StatusRow
                  label="Sick / Treatment"
                  value={
                    animalPopulation.pigSummary.sick +
                    animalPopulation.pigSummary.underTreatment
                  }
                  color="bg-amber-500"
                />
                <StatusRow
                  label="Pregnant"
                  value={animalPopulation.pigSummary.pregnant}
                  color="bg-violet-500"
                />
                <StatusRow
                  label="Farrowing soon"
                  value={animalPopulation.pigSummary.farrowingSoon}
                  color="bg-blue-500"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" /> Operational Alerts
              </CardTitle>
              <CardDescription>Stock, debts, livestock reminders</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {alerts.map((alert) => (
                <div key={alert.id} className="rounded-lg border p-3 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium leading-tight">{alert.title}</p>
                    <Badge
                      variant={alert.severity === "warning" ? "destructive" : "secondary"}
                      className="shrink-0 text-[10px]"
                    >
                      {alert.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{alert.detail}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Business Activity</CardTitle>
              <CardDescription>
                Latest recorded transactions across locations
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/settings/audit">
                View audit history <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                      <Receipt className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {tx.reference} Â· {tx.type}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tx.payment} Â· {tx.user} Â· {formatDate(tx.date)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {tx.amount > 0 ? formatRWF(tx.amount) : "Internal"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {tx.amount > 0 ? "Recorded" : "Not revenue (BR-007)"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

function EmployeeDashboard({ user }) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar
        title="Boutique Operations"
        subtitle={`Welcome back, ${user?.name?.split(" ")[0]} Â· Restricted operational view`}
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Sales Today"
            value={`${employeeKpis.todaySalesCount} sales`}
            hint={formatRWF(employeeKpis.todaySalesTotal)}
            icon={Receipt}
          />
          <KpiCard
            title="Customers with Debt"
            value={`${employeeKpis.customersWithDebt}`}
            hint="Follow up on balances"
            icon={CreditCard}
          />
          <KpiCard
            title="Low Stock Items"
            value={`${employeeKpis.lowStockCount}`}
            hint="Notify owner for reorder"
            icon={Package}
          />
          <Card className="flex flex-col justify-between p-5">
            <p className="text-sm font-medium">Quick Action</p>
            <Button asChild className="mt-3 w-full">
              <Link href="/boutique/sales">Record New Sale</Link>
            </Button>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Boutique Sales</CardTitle>
              <CardDescription>Sales you recorded today</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y">
                {employeeRecentSales.map((sale) => (
                  <div
                    key={sale.reference}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">{sale.reference}</p>
                      <p className="text-xs text-muted-foreground">
                        {sale.customer} Â· {formatDate(sale.date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatRWF(sale.total)}</p>
                      <p className="text-xs text-muted-foreground">
                        Cash {formatRWF(sale.cash)} Â· MoMo {formatRWF(sale.mobileMoney)}
                        {sale.credit > 0 && ` Â· Credit ${formatRWF(sale.credit)}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Egg Availability & Transfers</CardTitle>
              <CardDescription>Selected farm stock information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Farm-produced eggs available</p>
                    <p className="text-xs text-muted-foreground">
                      Batch EGG-2026-1222 Â· Farm â†’ Boutique
                    </p>
                  </div>
                  <Badge variant="secondary">140 trays</Badge>
                </div>
              </div>
              <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                Transferring eggs to the boutique updates stock internally and does not
                count as external sales revenue.
              </div>
              <Button asChild variant="outline" className="w-full">
                <Link href="/farm/transfers">View Egg Transfers</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Access Notice</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Financial reports, profit summaries, livestock management, and system settings
            are restricted to the business owner.
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

function KpiCard({ title, value, hint, icon: Icon, trend, trendUp }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        {Icon && (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
      <div className="mt-1 flex items-center gap-1.5 text-xs">
        {trend && (
          <span
            className={
              trendUp
                ? "text-emerald-600 dark:text-emerald-400 font-medium"
                : "text-muted-foreground"
            }
          >
            {trend}
          </span>
        )}
        {hint && <span className="text-muted-foreground">{hint}</span>}
      </div>
    </Card>
  )
}

function StatusRow({ label, value, color }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-muted-foreground">
        <span className={`h-2 w-2 rounded-full ${color}`} />
        {label}
      </span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  )
}