"use client"

import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { LogOut, Moon, Sun, Repeat, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuthStore } from "@/lib/store"
import { useUIStore } from "@/lib/ui-store"
import { LanguageSwitcher } from "@/components/layout/language-switcher"
import { useTranslation } from "@/lib/use-translation"

export function Topbar({ title, subtitle }) {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const { user, logout, switchRole } = useAuthStore()
  const { toggleMobileNav } = useUIStore()
  const { t } = useTranslation()

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b bg-background px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0 lg:hidden"
          onClick={toggleMobileNav}
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold leading-tight sm:text-lg">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-[11px] text-muted-foreground sm:text-xs">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Badge variant="outline" className="hidden sm:inline-flex">
          {user?.role === "OWNER" ? t("topbar.ownerView") : t("topbar.employeeView")}
        </Badge>

        <Button
          variant="outline"
          size="sm"
          onClick={switchRole}
          title="Demo: switch between Owner and Employee"
          className="hidden md:inline-flex"
        >
          <Repeat className="mr-1.5 h-3.5 w-3.5" />
          {t("topbar.switchRole")}
        </Button>

        <LanguageSwitcher compact className="h-8 w-[80px] text-xs" />

        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
              <Avatar className="h-9 w-9">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>{user?.name}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {user?.email}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={switchRole}>
              <Repeat className="mr-2 h-4 w-4" />
              {t("topbar.switchRole")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                logout()
                router.replace("/login")
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              {t("topbar.logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}