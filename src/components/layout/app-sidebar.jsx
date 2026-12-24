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
import { useUIStore } from "@/lib/ui-store"
import { useTranslation } from "@/lib/use-translation"
import { can } from "@/lib/permissions"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"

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

function SidebarContent({ mobile = false }) {
  const pathname = usePathname()
  const { user, sidebarCollapsed, toggleSidebar } = useAuthStore()
  const { setMobileNavOpen } = useUIStore()
  const { t } = useTranslation()
  const role = user?.role || "BOUTIQUE_EMPLOYEE"
  const collapsed = mobile ? false : sidebarCollapsed

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Brand */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b px-4",
          collapsed ? "justify-center" : "justify-between",
          mobile && "pr-10"
        )}
      >
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground">
              A
            </div>
            <div>
              <p className="text-sm font-semibold leading-none">ABMS</p>
              <p className="text-[10px] text-muted-foreground">AgriBusiness</p>
            </div>
          </div>
        )}
        {!mobile && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
        {NAV_SECTIONS.map((section) => {
          const visibleItems = section.items.filter((item) =>
            can(role, item.permission)
          )
          if (visibleItems.length === 0) return null

          return (
            <div key={section.labelKey}>
              {!collapsed && (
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
                      title={collapsed ? t(item.labelKey) : undefined}
                      onClick={() => {
                        if (mobile) setMobileNavOpen(false)
                      }}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                        collapsed && "justify-center px-2"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{t(item.labelKey)}</span>}
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t p-3">
        {!collapsed && (
          <div className="rounded-md bg-muted/60 px-3 py-2 text-xs">
            <p className="truncate font-medium">{user?.name}</p>
            <p className="text-muted-foreground">
              {role === "OWNER" ? t("role.owner") : t("role.employee")}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export function AppSidebar() {
  const { sidebarCollapsed } = useAuthStore()
  const { mobileNavOpen, setMobileNavOpen } = useUIStore()

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden h-dvh shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-200 lg:flex",
          sidebarCollapsed ? "w-[68px]" : "w-64"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent
          side="left"
          className="w-72 max-w-[85vw] border-r bg-sidebar p-0 text-sidebar-foreground"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">ABMS main navigation</SheetDescription>
          <SidebarContent mobile />
        </SheetContent>
      </Sheet>
    </>
  )
}