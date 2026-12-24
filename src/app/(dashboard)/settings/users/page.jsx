"use client"

import { useState } from "react"
import { Users, Plus } from "lucide-react"
import { toast } from "sonner"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAdminStore } from "@/lib/admin-store"
import { useAuthStore } from "@/lib/store"
import { formatDate } from "@/lib/format"

export default function UsersPage() {
  return (
    <AuthGate permission="settings.users">
      <UsersContent />
    </AuthGate>
  )
}

function UsersContent() {
  const { users, addUser, toggleUserActive, addAuditLog } = useAdminStore()
  const { user: currentUser } = useAuthStore()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", role: "BOUTIQUE_EMPLOYEE" })
  const [error, setError] = useState("")

  function handleAdd() {
    setError("")
    try {
      const created = addUser(form)
      addAuditLog({
        user: currentUser?.name,
        role: currentUser?.role,
        action: "USER_CREATED",
        entity: created.email,
        detail: `Role: ${created.role}`,
      })
      toast.success("User created", { description: created.email })
      setForm({ name: "", email: "", role: "BOUTIQUE_EMPLOYEE" })
      setOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  function handleToggle(u) {
    try {
      const nextActive = toggleUserActive(u.id)
      addAuditLog({
        user: currentUser?.name,
        role: currentUser?.role,
        action: nextActive ? "USER_ACTIVATED" : "USER_DEACTIVATED",
        entity: u.email,
        detail: u.name,
      })
      toast.success(nextActive ? "User activated" : "User deactivated", { description: u.email })
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Users" subtitle="Manage owner and employee accounts (FR-004)" />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex justify-end">
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> Add User
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4" /> User Accounts
            </CardTitle>
            <CardDescription>FR-002 Â· FR-004 Â· FR-005</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant={u.role === "OWNER" ? "default" : "secondary"}>
                        {u.role === "OWNER" ? "Business Owner" : "Boutique Employee"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{formatDate(u.createdAt)}</TableCell>
                    <TableCell>
                      {u.active ? (
                        <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="destructive">Deactivated</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={u.role === "OWNER"}
                        onClick={() => handleToggle(u)}
                      >
                        {u.active ? "Deactivate" : "Activate"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add User</DialogTitle>
            <DialogDescription>Create a new employee account</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Full name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="BOUTIQUE_EMPLOYEE">Boutique Employee</SelectItem>
                  <SelectItem value="OWNER">Business Owner</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!form.name || !form.email}>Create user</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}