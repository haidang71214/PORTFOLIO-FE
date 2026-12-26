"use client";

import { useEffect, useState } from "react";
import { pageTranslate } from "@/i18n/page-words";
import type { Locale } from "@/i18n/core";
import { activeFestival, type FestivalChoices, type FestivalTime } from "./dates";
import { DriftSky } from "./DriftSky";
import { FireworksSky } from "./FireworksSky";
import { SCENES } from "./scenes";

const SHOW_SECONDS = 7;

/** Lời chúc và một lúc hiệu ứng của ngày lễ trên portfolio, chỉ khi chủ trang bật và đang đúng dịp lễ */
export function PortfolioFestival({ choices, lang, time: preview }: { choices?: FestivalChoices; lang: Locale; time?: FestivalTime }) {
  const [time, setTime] = useState<FestivalTime | null>(null);
  useEffect(() => setTime(preview ?? activeFestival(choices ?? {}, Date.now())), [choices, preview]);
  if (!time) return null;
  const { effect, wish, charm } = SCENES[time.id];
  return (
    <div className="fe-over">
      {effect === "fireworks" ? <FireworksSky sky={{ x: [0.12, 0.88], y: [0.12, 0.45] }} seconds={SHOW_SECONDS} busy={1.3} /> : <DriftSky kind={effect} seconds={SHOW_SECONDS} />}
      <p className="fe-wish">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/art/le-hoi/${charm}.webp`} alt="" />{pageTranslate(lang)(wish, time.year)}
      </p>
    </div>
  );
}
