"use client";

import { useState, type ReactNode } from "react";
import { Loader2, Search } from "lucide-react";
import type { AuthUser } from "@/types";
import { errorMessage } from "@/utils/errorMessage";
import { getLocale, localeTag, t, useT } from "@/i18n";

const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
/** Tìm không cần gõ dấu */
export const matches = (query: string, ...fields: (string | null | undefined)[]) => plain(fields.filter(Boolean).join(" ")).includes(plain(query.trim()));

export const day = (value?: string | null) => value ? new Date(value).toLocaleDateString(localeTag(getLocale())) : t("Chưa rõ");

export function SearchBox({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return <label className="st-search"><Search size={18} aria-hidden="true" /><input className="st-input" type="search" aria-label={label} placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

export function Choice({ label, value, onChange, all, options }: { label: string; value: string; onChange: (value: string) => void; all?: string; options: readonly (readonly [string, string])[] }) {
  const t = useT();
  return (
    <select className="st-input" aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      {all && <option value="">{all}</option>}
      {options.map(([key, name]) => <option key={key} value={key}>{t(name)}</option>)}
    </select>
  );
}

export function Face({ user }: { user?: Pick<AuthUser, "username" | "images_url"> }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <span className="st-avatar" aria-hidden="true">{user?.images_url ? <img src={user.images_url} alt="" /> : user?.username.slice(0, 1).toUpperCase() ?? "?"}</span>;
}

/** Trạng thái chung của một danh sách: đang tải, lỗi, trống */
export function ListState({ loading, error, empty, retry, children }: { loading: boolean; error?: unknown; empty: string | false; retry: () => void; children: ReactNode }) {
  const t = useT();
  if (loading) return <p role="status">{t("Đang tải")}</p>;
  if (error) return <div className="st-empty"><p>{errorMessage(error, t("Không tải được danh sách"))}</p><button type="button" className="st-btn" onClick={retry}>{t("Thử lại")}</button></div>;
  if (empty) return <div className="st-empty"><p>{empty}</p></div>;
  return children;
}

const STEP = 30;
/** Danh sách dài chỉ vẽ từng đoạn */
export function useShown<T>(items: T[]) {
  const t = useT();
  const [count, setCount] = useState(STEP);
  const rest = items.length - count;
  return { shown: items.slice(0, count), more: rest > 0 && <button type="button" className="st-btn" onClick={() => setCount(count + STEP)}>{t("Xem thêm {}", Math.min(rest, STEP))}</button> };
}

export function Submit({ busy, children }: { busy: boolean; children: ReactNode }) {
  const t = useT();
  return <button className="st-btn st-main" disabled={busy}>{busy && <Loader2 size={17} className="st-spin" />}{busy ? t("Đang lưu") : children}</button>;
}
