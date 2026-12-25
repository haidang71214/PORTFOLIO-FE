"use client";

import { useEffect, useState } from "react";
import { pageTranslate } from "@/i18n/page-words";
import type { Locale } from "@/i18n/core";
import { activeFestival, type FestivalChoices, type FestivalTime } from "./dates";
import { FireworksSky } from "./FireworksSky";

const SHOW_SECONDS = 7;

/** Lời chúc và ít pháo hoa trên portfolio, chỉ khi chủ trang bật và đang đúng dịp lễ */
export function PortfolioFestival({ choices, lang, time: preview }: { choices?: FestivalChoices; lang: Locale; time?: FestivalTime }) {
  const [time, setTime] = useState<FestivalTime | null>(null);
  useEffect(() => setTime(preview ?? activeFestival(choices ?? {}, Date.now())), [choices, preview]);
  if (!time) return null;
  return (
    <div className="fe-over">
      <FireworksSky sky={{ x: [0.12, 0.88], y: [0.12, 0.45] }} seconds={SHOW_SECONDS} busy={1.3} />
      <p className="fe-wish">{pageTranslate(lang)("Chúc mừng năm mới {}", time.year)}</p>
    </div>
  );
}
