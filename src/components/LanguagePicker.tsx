"use client";

import { LOCALES, setLocale, useLocale, useT, type Locale } from "@/i18n";

/** Ô chọn ngôn ngữ của web. Bản gọn chỉ hiện chữ viết tắt, danh sách mở ra vẫn đủ tên */
export default function LanguagePicker({ className = "", full = false }: { className?: string; full?: boolean }) {
  const locale = useLocale();
  const t = useT();
  const now = LOCALES.find((item) => item.id === locale)!;
  return (
    <label className={`lang-pick ${className}`}>
      <span aria-hidden="true">{full ? now.name : now.short}</span>
      <select aria-label={t("Ngôn ngữ")} value={locale} onChange={(event) => void setLocale(event.target.value as Locale)}>
        {LOCALES.map((item) => <option key={item.id} value={item.id} lang={item.tag}>{item.name}</option>)}
      </select>
    </label>
  );
}
