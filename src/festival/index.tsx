"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { activeFestival, FESTIVALS, nextTime, type FestivalChoices, type FestivalId, type FestivalTime } from "./dates";
import { useT } from "@/i18n";

interface Festival { time: FestivalTime | null; preview: boolean }
const Context = createContext<Festival>({ time: null, preview: false });
export const useFestival = () => useContext(Context);

const KEY = "le-hoi";
const readPreview = (): FestivalId | null => {
  const asked = new URLSearchParams(window.location.search).get(KEY);
  if (asked) sessionStorage.setItem(KEY, asked);
  const id = asked ?? sessionStorage.getItem(KEY);
  return FESTIVALS.find((item) => item.id === id)?.id ?? null;
};

/** Cả web đang vào dịp lễ nào. `rendered` là lúc server dựng trang, để lần vẽ đầu ở trình duyệt giống hệt */
export function FestivalProvider({ choices, rendered, children }: { choices: FestivalChoices; rendered: number; children: ReactNode }) {
  const t = useT();
  const [now, setNow] = useState(rendered);
  const [preview, setPreview] = useState<FestivalId | null>(null);
  useEffect(() => {
    setNow(Date.now());
    try { setPreview(readPreview()); } catch { /* Trình duyệt chặn lưu trữ thì không xem thử được, web vẫn chạy */ }
    // Qua nửa đêm thì trang đang mở cũng đổi theo
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const real = activeFestival(choices, now);
  const time = preview ? nextTime(preview, choices, now) : real;
  const key = time && `${time.id}${time.day}${time.from}${time.to}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(() => ({ time, preview: preview !== null }), [key, preview]);
  const leave = () => { sessionStorage.removeItem(KEY); window.location.assign(window.location.pathname); };
  return (
    <Context.Provider value={value}>
      {children}
      {preview && <p className="fe-preview" role="status">{t("Đang xem thử giao diện {}", t(FESTIVALS.find((item) => item.id === preview)!.name))}<button type="button" onClick={leave}>{t("Thôi xem")}</button></p>}
    </Context.Provider>
  );
}
