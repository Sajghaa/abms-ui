"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Sprout, Store, ShieldCheck, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuthStore } from "@/lib/store"
import { LanguageSwitcher } from "@/components/layout/language-switcher"

export default function LoginPage() {
  const router = useRouter()
  const { login, isAuthenticated } = useAuthStore()
  const [role, setRole] = useState("OWNER")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  useEffect(() => {
    if (isAuthenticated) router.replace("/dashboard")
  }, [isAuthenticated, router])

  function handleSubmit(e) {
    e.preventDefault()
    login({ email: email || (role === "OWNER" ? "owner@abms.rw" : "employee@abms.rw"), role })
    router.replace("/dashboard")
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between bg-primary/5 p-10 border-r">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
            A
          </div>
          <span className="font-semibold text-lg">ABMS</span>
        </div>

        <div className="space-y-6 max-w-md">
          <Badge variant="secondary">AgriBusiness Management System</Badge>
          <h1 className="text-4xl font-bold tracking-tight leading-tight">
            One place for your boutique and farm.
          </h1>
          <p className="text-muted-foreground">
            Track daily sales, inventory, livestock, egg production, feed consumption, expenses, and consolidated profit — without handwritten records.
          </p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border bg-background/60 p-3">
              <Store className="h-4 w-4 mb-1 text-[var(--chart-1)]" />
              <p className="font-medium">Boutique</p>
              <p className="text-xs text-muted-foreground">Products, sales, stock, debts</p>
            </div>
            <div className="rounded-lg border bg-background/60 p-3">
              <Sprout className="h-4 w-4 mb-1 text-[var(--chart-2)]" />
              <p className="font-medium">Farm</p>
              <p className="text-xs text-muted-foreground">Hens, pigs, eggs, feed</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Currency: Rwandan Franc (RWF) · Version 1.0
        </p>
      </div>

      {/* Right login form */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Sign in to ABMS</CardTitle>
            <CardDescription>
              Select your role to preview the corresponding interface
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Role selector */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole("OWNER")}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    role === "OWNER"
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "hover:bg-muted/50"
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 mb-1" />
                  <p className="text-sm font-medium">Business Owner</p>
                  <p className="text-[11px] text-muted-foreground">Full access</p>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("BOUTIQUE_EMPLOYEE")}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    role === "BOUTIQUE_EMPLOYEE"
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "hover:bg-muted/50"
                  }`}
                >
                  <Store className="h-4 w-4 mb-1" />
                  <p className="text-sm font-medium">Boutique Employee</p>
                  <p className="text-[11px] text-muted-foreground">Operational access</p>
                </button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email (optional in demo)</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={role === "OWNER" ? "owner@abms.rw" : "employee@abms.rw"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password (demo mode — any value)</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full">
                Continue as {role === "OWNER" ? "Owner" : "Boutique Employee"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                UI prototype mode — authentication will be enforced by backend in production.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}