"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Store,
  Package,
  Boxes,
  Receipt,
  Users,
  Truck,
  CreditCard,
  Sprout,
  Egg,
  Bird,
  PiggyBank,
  HeartPulse,
  Baby,
  Wheat,
  ArrowLeftRight,
  Wallet,
  TrendingUp,
  FileBarChart,
  Settings,
  Shield,
  History,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/lib/store"
import { can } from "@/lib/permissions"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/lib/use-translation"

const NAV_SECTIONS = [
  {
    labelKey: "nav.overview",
    items: [
      { labelKey: "nav.dashboard", href: "/dashboard", icon: LayoutDashboard, permission: "dashboard" },
    ],
  },
  {
    labelKey: "nav.boutique",
    items: [
      { labelKey: "nav.overview", href: "/boutique", icon: Store, permission: "boutique.overview" },
      { labelKey: "nav.products", href: "/boutique/products", icon: Package, permission: "boutique.products.view" },
      { labelKey: "nav.inventory", href: "/boutique/inventory", icon: Boxes, permission: "boutique.inventory.view" },
      { labelKey: "nav.sales", href: "/boutique/sales", icon: Receipt, permission: "boutique.sales" },
      { labelKey: "nav.purchases", href: "/boutique/purchases", icon: Truck, permission: "boutique.purchases" },
      { labelKey: "nav.customers", href: "/boutique/customers", icon: Users, permission: "boutique.customers" },
      { labelKey: "nav.suppliers", href: "/boutique/suppliers", icon: Truck, permission: "boutique.suppliers" },
      { labelKey: "nav.payments", href: "/boutique/payments", icon: CreditCard, permission: "boutique.payments" },
    ],
  },
  {
    labelKey: "nav.farm",
    items: [
      { labelKey: "nav.overview", href: "/farm", icon: Sprout, permission: "farm.overview" },
      { labelKey: "nav.henGroups", href: "/farm/hens", icon: Bird, permission: "farm.hens" },
      { labelKey: "nav.pigGroups", href: "/farm/pig-groups", icon: PiggyBank, permission: "farm.pigs" },
      { labelKey: "nav.individualPigs", href: "/farm/pigs", icon: PiggyBank, permission: "farm.pigs" },
      { labelKey: "nav.healthRecords", href: "/farm/health", icon: HeartPulse, permission: "farm.health" },
      { labelKey: "nav.breeding", href: "/farm/breeding", icon: Baby, permission: "farm.breeding" },
      { labelKey: "nav.eggs", href: "/farm/eggs", icon: Egg, permission: "farm.eggs.view" },
      { labelKey: "nav.feed", href: "/farm/feed", icon: Wheat, permission: "farm.feed" },
      { labelKey: "nav.farmSales", href: "/farm/sales", icon: Receipt, permission: "farm.sales" },
      { labelKey: "nav.transfers", href: "/farm/transfers", icon: ArrowLeftRight, permission: "farm.transfers.workflow" },
    ],
  },
  {
    labelKey: "nav.finance",
    items: [
      { labelKey: "nav.boutiqueExpenses", href: "/finance/boutique-expenses", icon: Wallet, permission: "boutique.expenses.record" },
      { labelKey: "nav.farmExpenses", href: "/finance/farm-expenses", icon: Wallet, permission: "finance.expenses.farm" },
      { labelKey: "nav.revenue", href: "/finance/revenue", icon: TrendingUp, permission: "finance.revenue" },
      { labelKey: "nav.pnl", href: "/finance/pnl", icon: TrendingUp, permission: "finance.pnl" },
      { labelKey: "nav.cashflow", href: "/finance/cashflow", icon: TrendingUp, permission: "finance.cashflow" },
      { labelKey: "nav.debts", href: "/finance/debts", icon: CreditCard, permission: "finance.debts" },
    ],
  },
  {
    labelKey: "nav.reports",
    items: [
      { labelKey: "nav.salesReports", href: "/reports/sales", icon: FileBarChart, permission: "reports.view" },
      { labelKey: "nav.inventoryReports", href: "/reports/inventory", icon: FileBarChart, permission: "reports.view" },
      { labelKey: "nav.livestockReports", href: "/reports/livestock", icon: FileBarChart, permission: "reports.view" },
      { labelKey: "nav.eggReports", href: "/reports/eggs", icon: FileBarChart, permission: "reports.view" },
      { labelKey: "nav.financialReports", href: "/reports/financial", icon: FileBarChart, permission: "reports.view" },
    ],
  },
  {
    labelKey: "nav.settings",
    items: [
      { labelKey: "nav.users", href: "/settings/users", icon: Users, permission: "settings.users" },
      { labelKey: "nav.roles", href: "/settings/roles", icon: Shield, permission: "settings.roles" },
      { labelKey: "nav.businessSettings", href: "/settings/business", icon: Settings, permission: "settings.business" },
      { labelKey: "nav.audit", href: "/settings/audit", icon: History, permission: "settings.audit" },
    ],
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { user, sidebarCollapsed, toggleSidebar } = useAuthStore()
  const { t } = useTranslation()
  const role = user?.role || "BOUTIQUE_EMPLOYEE"

  return (
    <aside
      className={cn(
        "flex h-screen flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-200",
        sidebarCollapsed ? "w-[68px]" : "w-64"
      )}
    >
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b px-4">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              A
            </div>
            <div>
              <p className="text-sm font-semibold leading-none">ABMS</p>
              <p className="text-[10px] text-muted-foreground">AgriBusiness</p>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {NAV_SECTIONS.map((section) => {
          const visibleItems = section.items.filter((item) =>
            can(role, item.permission)
          )
          if (visibleItems.length === 0) return null

     return (
        <div key={section.labelKey}>
          {!sidebarCollapsed && (
            <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {t(section.labelKey)}
            </p>
          )}
      
          <div className="space-y-0.5">
            {visibleItems.map((item) => {
              const Icon = item.icon
              const active =
                pathname === item.href || pathname.startsWith(item.href + "/")
            
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={sidebarCollapsed ? t(item.labelKey) : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                    sidebarCollapsed && "justify-center px-2"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!sidebarCollapsed && (
                    <span className="truncate">{t(item.labelKey)}</span>
                  )}
                </Link>
              )
      })}
    </div>
  </div>
)
        })}
      </nav>

      {/* Footer role indicator */}
      <div className="border-t p-3">
        {!sidebarCollapsed && (
          <div className="rounded-md bg-muted/60 px-3 py-2 text-xs">
            <p className="font-medium">{user?.name}</p>
            <p className="text-muted-foreground">
              {role === "OWNER" ? t("role.owner") : t("role.employee")}
            </p>
          </div>
        )}
      </div>
    </aside>
  )
}