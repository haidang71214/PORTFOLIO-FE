"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { useLayerDrift } from "@/builder/blocks/layered";
import { useT } from "@/i18n";
import { vnMidnight, type FestivalTime } from "./dates";
import { DriftSky } from "./DriftSky";
import { FireworksSky } from "./FireworksSky";
import { SCENES } from "./scenes";

const SKY = { x: [0.5, 0.95], y: [0.1, 0.42] } satisfies { x: [number, number]; y: [number, number] };
const PHONE_SKY = { x: [0.12, 0.88], y: [0.42, 0.58] } satisfies typeof SKY;
const two = (value: number) => String(value).padStart(2, "0");

/** Thời gian còn lại tới ngày lễ. Trả về null khi đã tới */
function useCountdown(until: number): [days: number, hours: number, minutes: number, seconds: number] | null | undefined {
  const [left, setLeft] = useState<number>();
  useEffect(() => {
    const tick = () => setLeft(until - Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [until]);
  if (left === undefined) return undefined;
  if (left <= 0) return null;
  const total = Math.floor(left / 1000);
  return [Math.floor(total / 86400), Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60];
}

/** Màn mở đầu của trang chủ trong ngày lễ: cảnh nhiều lớp, đồng hồ đếm ngược và hiệu ứng riêng của từng dịp */
export function FestivalHero({ time }: { time: FestivalTime }) {
  const t = useT();
  const art = useRef<HTMLDivElement>(null);
  const { title, lead, until, effect, layers } = SCENES[time.id];
  useLayerDrift(art, layers, !useReducedMotion());
  const left = useCountdown(vnMidnight(time.day));
  const [phone, setPhone] = useState(false);
  useEffect(() => setPhone(window.innerWidth < 760), []);
  return (
    <section className={`fe-hero fe-${time.id}`}>
      <div ref={art} className="fe-art" aria-hidden="true"><div>
        {layers.map(({ name }) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={name} src={`/art/le-hoi/${time.id}/${name}.webp`} alt="" draggable={false} className={`fe-${name}`} />
        ))}
      </div></div>
      {effect === "fireworks"
        ? <FireworksSky sky={phone ? PHONE_SKY : SKY} year={time.year} busy={left === null ? 1.5 : 1} />
        : <DriftSky kind={effect} />}
      <div className="st-wrap fe-copy">
        <h1>{t(title, time.year)}</h1>
        <p className="st-lead">{t(lead)}</p>
        {left && (
          <p className="fe-clock" role="timer">
            <span>{t("Còn")}</span>
            {left[0] > 0 && <><strong>{left[0]}</strong><span>{t("ngày")}</span></>}
            <strong>{two(left[1])}</strong><i>:</i><strong>{two(left[2])}</strong><i>:</i><strong key={left[3]}>{two(left[3])}</strong>
            <span>{t(until)}</span>
          </p>
        )}
        <div className="st-row"><Link href="/manager/builder" className="st-btn st-main">{t("Ghép portfolio")}</Link><Link href="/templates" className="st-btn">{t("Xem mẫu")}</Link></div>
      </div>
    </section>
  );
}
