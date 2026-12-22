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

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        permission: "dashboard",
      },
    ],
  },
  {
    label: "Boutique",
    items: [
      { label: "Overview", href: "/boutique", icon: Store, permission: "boutique.overview" },
      { label: "Products", href: "/boutique/products", icon: Package, permission: "boutique.products.view" },
      { label: "Inventory", href: "/boutique/inventory", icon: Boxes, permission: "boutique.inventory.view" },
      { label: "Sales", href: "/boutique/sales", icon: Receipt, permission: "boutique.sales" },
      { label: "Purchases", href: "/boutique/purchases", icon: Truck, permission: "boutique.purchases" },
      { label: "Customers", href: "/boutique/customers", icon: Users, permission: "boutique.customers" },
      { label: "Suppliers", href: "/boutique/suppliers", icon: Truck, permission: "boutique.suppliers" },
      { label: "Payments", href: "/boutique/payments", icon: CreditCard, permission: "boutique.payments" },
    ],
  },
  {
    label: "Farm",
    items: [
      { label: "Overview", href: "/farm", icon: Sprout, permission: "farm.overview" },
      { label: "Hen Groups", href: "/farm/hens", icon: Bird, permission: "farm.hens" },
      { label: "Pig Groups", href: "/farm/pig-groups", icon: PiggyBank, permission: "farm.pigs" },
      { label: "Individual Pigs", href: "/farm/pigs", icon: PiggyBank, permission: "farm.pigs" },
      { label: "Health Records", href: "/farm/health", icon: HeartPulse, permission: "farm.health" },
      { label: "Breeding & Pregnancy", href: "/farm/breeding", icon: Baby, permission: "farm.breeding" },
      { label: "Egg Production", href: "/farm/eggs", icon: Egg, permission: "farm.eggs.view" },
      { label: "Feed Management", href: "/farm/feed", icon: Wheat, permission: "farm.feed" },
      { label: "Farm Sales", href: "/farm/sales", icon: Receipt, permission: "farm.sales" },
      { label: "Transfers", href: "/farm/transfers", icon: ArrowLeftRight, permission: "farm.transfers.workflow" },
    ],
  },
  {
    label: "Financial Management",
    items: [
      { label: "Boutique Expenses", href: "/finance/boutique-expenses", icon: Wallet, permission: "finance.expenses.boutique" },
      { label: "Farm Expenses", href: "/finance/farm-expenses", icon: Wallet, permission: "finance.expenses.farm" },
      { label: "Revenue", href: "/finance/revenue", icon: TrendingUp, permission: "finance.revenue" },
      { label: "Profit & Loss", href: "/finance/pnl", icon: TrendingUp, permission: "finance.pnl" },
      { label: "Cash Flow", href: "/finance/cashflow", icon: TrendingUp, permission: "finance.cashflow" },
      { label: "Debts", href: "/finance/debts", icon: CreditCard, permission: "finance.debts" },
    ],
  },
  {
    label: "Reports",
    items: [
      { label: "Sales Reports", href: "/reports/sales", icon: FileBarChart, permission: "reports.view" },
      { label: "Inventory Reports", href: "/reports/inventory", icon: FileBarChart, permission: "reports.view" },
      { label: "Livestock Reports", href: "/reports/livestock", icon: FileBarChart, permission: "reports.view" },
      { label: "Egg Production Reports", href: "/reports/eggs", icon: FileBarChart, permission: "reports.view" },
      { label: "Financial Reports", href: "/reports/financial", icon: FileBarChart, permission: "reports.view" },
    ],
  },
  {
    label: "Settings & Administration",
    items: [
      { label: "Users", href: "/settings/users", icon: Users, permission: "settings.users" },
      { label: "Roles & Permissions", href: "/settings/roles", icon: Shield, permission: "settings.roles" },
      { label: "Business Settings", href: "/settings/business", icon: Settings, permission: "settings.business" },
      { label: "Audit History", href: "/settings/audit", icon: History, permission: "settings.audit" },
    ],
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { user, sidebarCollapsed, toggleSidebar } = useAuthStore()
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
            <div key={section.label}>
              {!sidebarCollapsed && (
                <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {section.label}
                </p>
              )}
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon
                  const active = pathname === item.href || pathname.startsWith(item.href + "/")
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                        sidebarCollapsed && "justify-center px-2"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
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
              {role === "OWNER" ? "Business Owner" : "Boutique Employee"}
            </p>
          </div>
        )}
      </div>
    </aside>
  )
}