"use client"

import { useEffect } from "react"
import { Globe } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useTranslation } from "@/lib/use-translation"

export function LanguageSwitcher({ className, compact = false }) {
  const { language, setLanguage, languages } = useTranslation()

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return (
    <Select value={language} onValueChange={setLanguage}>
      <SelectTrigger
        className={className || (compact ? "h-8 w-[76px]" : "w-[160px]")}
        aria-label="Language"
      >
        <Globe className="mr-1.5 h-3.5 w-3.5 shrink-0" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {languages.map((l) => (
          <SelectItem key={l.code} value={l.code}>
            {compact ? l.short : l.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}