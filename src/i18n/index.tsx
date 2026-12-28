"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { between, isLocale, lookup, translateProps, type Dict, type Locale, type PhraseBook, type Translate } from "./core";

export { LOCALES, isLocale, localeTag, translateAll } from "./core";
export type { Locale, Translate } from "./core";

const STORE = "locale";
const dicts: Partial<Record<Locale, Dict>> = { vi: {} };
const FILES = { en: () => import("./en"), zh: () => import("./zh") };
const listeners = new Set<() => void>();
let current: Locale = "vi";

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const emit = () => listeners.forEach((listener) => listener());

async function load(locale: Locale) {
  if (dicts[locale] || locale === "vi") return;
  dicts[locale] = (await FILES[locale]()).default;
}

/** Hàm dịch của từng ngôn ngữ chỉ tạo một lần, nên dùng được trong danh sách phụ thuộc của hook */
const makers = Object.fromEntries((["vi", "en", "zh"] as const).map((locale) => [locale, (text, ...values) => lookup(dicts[locale], text, values)])) as Record<Locale, Translate>;
const waiting = Object.fromEntries((["en", "zh"] as const).map((locale) => [locale, (text, ...values) => lookup(undefined, text, values)])) as Record<string, Translate>;

export const getLocale = () => current;
export const useLocale = () => useSyncExternalStore(subscribe, getLocale, () => "vi" as Locale);

/** Dùng ngoài component, ví dụ trong một hàm phụ. Trong component thì dùng useT để tự vẽ lại khi đổi ngôn ngữ */
export const t: Translate = (text, ...values) => makers[current](text, ...values);
export const useT = (): Translate => makers[useLocale()];

/** Hàm dịch của một ngôn ngữ khác với giao diện, ví dụ ngôn ngữ của trang portfolio đang ghép */
export function useTranslator(locale: Locale): Translate {
  const ready = useSyncExternalStore(subscribe, () => !!dicts[locale], () => locale === "vi");
  useEffect(() => {
    if (!ready) void load(locale).then(emit);
  }, [locale, ready]);
  return ready ? makers[locale] : waiting[locale];
}

const show = () => { delete document.documentElement.dataset.loading; };

export async function setLocale(locale: Locale) {
  try {
    await load(locale);
  } catch {
    // Không tải được từ điển thì giữ ngôn ngữ đang dùng
    return show();
  }
  current = locale;
  localStorage.setItem(STORE, locale);
  document.documentElement.lang = locale === "zh" ? "zh-Hans" : locale;
  emit();
  show();
}

/** Đổi nội dung ví dụ còn nguyên trong các khối từ ngôn ngữ này sang ngôn ngữ khác, kể cả câu riêng của từng mẫu */
export async function retranslate<T extends { props: unknown }>(blocks: T[], from: Locale, to: Locale, book?: PhraseBook, inBlocks?: ReadonlySet<string>): Promise<T[]> {
  await Promise.all([load(from), load(to)]);
  return translateProps(blocks, between(from, to, dicts, book, inBlocks));
}

/** Server có vài câu kèm con số, nên phải dò theo mẫu có chỗ trống */
export function translateMessage(message: string): string {
  const dict = dicts[current] ?? {};
  if (dict[message] || current === "vi") return dict[message] ?? message;
  for (const [key, line] of Object.entries(dict)) {
    if (!key.includes("{}") || key.length < 8) continue;
    const pattern = key.split("{}").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)");
    const match = message.match(new RegExp(`^${pattern}$`));
    if (match) return lookup({ [key]: line }, key, match.slice(1).map((part) => dict[part] ?? part));
  }
  return message;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const saved = localStorage.getItem(STORE);
    if (isLocale(saved) && saved !== "vi") void setLocale(saved);
    else show();
  }, []);
  const translate = useT();
  // Tên tab do server viết bằng tiếng Việt, mỗi lần chuyển trang lại được đặt mới
  useEffect(() => {
    let own = "";
    const apply = () => {
      if (document.title === own) return;
      const [, name, tail] = document.title.match(/^(.*?)( - DenDen)?$/)!;
      own = translate(name) + (tail ?? "");
      if (own !== document.title) document.title = own;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [translate]);
  return children;
}
