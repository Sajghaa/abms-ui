"use client"

import { useLanguageStore } from "@/lib/language-store"
import { translations, LANGUAGES } from "@/lib/translations"

export function useTranslation() {
  const language = useLanguageStore((s) => s.language)
  const setLanguage = useLanguageStore((s) => s.setLanguage)

  function t(key, vars) {
    const dict = translations[language] || translations.en
    let value = dict[key]
    if (value === undefined) value = translations.en[key]
    if (value === undefined) value = key
    if (vars && typeof value === "string") {
      value = value.replace(/\{(\w+)\}/g, (_, k) =>
        vars[k] !== undefined ? vars[k] : `{${k}}`
      )
    }
    return value
  }

  return { t, language, setLanguage, languages: LANGUAGES }
}