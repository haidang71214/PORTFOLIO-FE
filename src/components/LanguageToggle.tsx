"use client";

import { useI18n } from "@/context/I18nContext";

export default function LanguageToggle() {
  const { locale, setLocale } = useI18n();
  return (
    <button type="button" className="st-btn st-icon" aria-label={locale === "vi" ? "Switch to English" : "Chuyển sang tiếng Việt"} onClick={() => setLocale(locale === "vi" ? "en" : "vi")}>
      {locale === "vi" ? "VI" : "EN"}
    </button>
  );
}
