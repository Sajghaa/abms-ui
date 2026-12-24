"use client"

import { ShieldCheck, Store, Shield } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { can } from "@/lib/permissions"

const MATRIX = [
  { fn: "Dashboard", perm: "dashboard", owner: "Full", employee: "Operational overview" },
  { fn: "Boutique management", perm: "boutique.overview", owner: "Full", employee: "Full operational access" },
  { fn: "Product management", perm: "boutique.products.view", owner: "Full", employee: "View + authorized operations" },
  { fn: "Inventory management", perm: "boutique.inventory.view", owner: "Full", employee: "View + authorized movements" },
  { fn: "Sales management", perm: "boutique.sales", owner: "Full", employee: "Full" },
  { fn: "Customer management", perm: "boutique.customers", owner: "Full", employee: "Full" },
  { fn: "Customer payments", perm: "boutique.customers", owner: "Full", employee: "Full" },
  { fn: "Supplier management", perm: "boutique.suppliers", owner: "Full", employee: "Authorized operations" },
  { fn: "Farm dashboard", perm: "farm.overview", owner: "Full", employee: "Selected information" },
  { fn: "Egg availability", perm: "farm.eggs.view", owner: "Full", employee: "View" },
  { fn: "Egg transfers", perm: "farm.transfers.workflow", owner: "Full", employee: "Authorized workflow" },
  { fn: "Hen management", perm: "farm.hens", owner: "Full", employee: "No" },
  { fn: "Pig management", perm: "farm.pigs", owner: "Full", employee: "No" },
  { fn: "Farm expenses", perm: "finance.expenses.farm", owner: "Full", employee: "No" },
  { fn: "Boutique expenses", perm: "boutique.expenses.record", owner: "Full", employee: "Record only" },
  { fn: "Financial reports", perm: "finance.revenue", owner: "Full", employee: "No" },
  { fn: "User management", perm: "settings.users", owner: "Full", employee: "No" },
  { fn: "System settings", perm: "settings.business", owner: "Full", employee: "No" },
]

export default function RolesPage() {
  return (
    <AuthGate permission="settings.roles">
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar title="Roles & Permissions" subtitle="SRS Â§3.3 permission matrix â€” enforced in UI and backend" />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" /> Business Owner
                </CardTitle>
                <CardDescription>Full access to all modules, reports, and settings</CardDescription>
              </CardHeader>
              <CardContent>
                <Badge>All permissions</Badge>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-primary" /> Boutique Employee
                </CardTitle>
                <CardDescription>Operational access to boutique + selected farm info</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Restricted from financial reports, profit summaries, livestock management, settings, and user management.
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-4 w-4" /> Permission Matrix
              </CardTitle>
              <CardDescription>FR-002 Â· FR-003 Â· BR-018</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Function</TableHead>
                    <TableHead>Permission key</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Employee</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MATRIX.map((row) => (
                    <TableRow key={row.fn}>
                      <TableCell className="font-medium">{row.fn}</TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">{row.perm}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                          {row.owner}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {can("BOUTIQUE_EMPLOYEE", row.perm) ? (
                          <Badge variant="secondary">{row.employee}</Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">No access</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </main>
      </div>
    </AuthGate>
  )
}