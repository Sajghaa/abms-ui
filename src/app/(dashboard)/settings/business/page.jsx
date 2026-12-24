"use client"

import { useState } from "react"
import { Settings, Plus, Info, Globe } from "lucide-react"
import { toast } from "sonner"
import { Topbar } from "@/components/layout/topbar"
import { AuthGate } from "@/components/layout/auth-gate"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAdminStore } from "@/lib/admin-store"
import { useAuthStore } from "@/lib/store"
import { LanguageSwitcher } from "@/components/layout/language-switcher"
import { useTranslation } from "@/lib/use-translation"

export default function BusinessSettingsPage() {
  return (
    <AuthGate permission="settings.business">
      <BusinessSettingsContent />
    </AuthGate>
  )
}

function BusinessSettingsContent() {
  const { settings, updateSettings, addExpenseCategory, addAuditLog } = useAdminStore()
  const { user } = useAuthStore()
  const [newCat, setNewCat] = useState("")
  const [busName, setBusName] = useState(settings.businessName)
  const [location, setLocation] = useState(settings.locationName)
  const { t } = useTranslation()

  function handleSaveBasic() {
    updateSettings({ businessName: busName.trim(), locationName: location.trim() })
    addAuditLog({
      user: user?.name,
      role: user?.role,
      action: "SETTINGS_UPDATED",
      entity: "Business Settings",
      detail: `Name: ${busName}, Location: ${location}`,
    })
    toast.success("Business settings saved")
  }

  function handleAddCategory() {
    try {
      const created = addExpenseCategory(newCat)
      toast.success("Expense category added", { description: created })
      setNewCat("")
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Topbar title="Business Settings" subtitle="Currency, units, categories, and valuation method (FR-009 Â· FR-105)" />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-4 w-4" /> Business Profile
            </CardTitle>
            <CardDescription>Initial currency: Rwandan Franc (RWF)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 max-w-lg">
            <div className="space-y-2">
              <Label>Business name</Label>
              <Input value={busName} onChange={(e) => setBusName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Input value={`${settings.currency} â€” Rwandan Franc`} disabled />
            </div>
            <Button onClick={handleSaveBasic} disabled={!busName.trim()}>Save profile</Button>
          </CardContent>
        </Card>

        <Card>
  <CardHeader>
    <CardTitle className="flex items-center gap-2">
      <Globe className="h-4 w-4" /> {t("settings.languageTitle")}
    </CardTitle>
    <CardDescription>{t("settings.languageDesc")}</CardDescription>
  </CardHeader>
  <CardContent className="space-y-3 max-w-lg">
    <div className="space-y-2">
      <Label>{t("settings.languageLabel")}</Label>
      <LanguageSwitcher />
    </div>
    <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
      {t("settings.languageNote")}
    </div>
  </CardContent>
</Card>

        <Card>
          <CardHeader>
            <CardTitle>Farm Production Valuation (Open Decision #3)</CardTitle>
            <CardDescription>SRS Â§7 â€” how farm-produced eggs and livestock are valued for profit calculations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 max-w-lg">
            <Select
              value={settings.eggValuationMethod}
              onValueChange={(v) => {
                updateSettings({ eggValuationMethod: v })
                toast.success("Valuation method updated")
              }}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="cost_of_production">Cost of production (feed + health allocated)</SelectItem>
                <SelectItem value="estimated_flat">Estimated flat cost per tray</SelectItem>
                <SelectItem value="zero_cost">Zero cost basis (cash view)</SelectItem>
              </SelectContent>
            </Select>
            <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground flex gap-2">
              <Info className="h-4 w-4 shrink-0" />
              Recommended: cost-of-production valuation. Production costs remain distinct from sales revenue and internal transfers.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense Categories</CardTitle>
            <CardDescription>FR-105 â€” configurable categories used in expense forms</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {settings.expenseCategories.map((c) => (
                <Badge key={c} variant="secondary">{c}</Badge>
              ))}
            </div>
            <div className="flex gap-2 max-w-md">
              <Input
                placeholder="New category name"
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
              />
              <Button onClick={handleAddCategory} disabled={!newCat.trim()}>
                <Plus className="mr-1 h-4 w-4" /> Add
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Units of Measure</CardTitle>
            <CardDescription>FR-009 â€” configured units used for products and farm inventory</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {settings.units.map((u) => (
              <Badge key={u} variant="outline">{u}</Badge>
            ))}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}