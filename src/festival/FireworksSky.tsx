"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { runEffect, watchPace, weakDevice } from "@/builder/effects";
import { Fireworks } from "./fireworks";

export interface Sky { x: [from: number, to: number]; y: [from: number, to: number] }

/**
 * Bầu trời có pháo hoa. Bấm hoặc chạm vào khung cha thì bắn thêm một quả ở đúng chỗ đó.
 * `seconds` có giá trị thì chỉ bắn chừng ấy giây rồi thôi. `year` là con số nổ ra giữa trời.
 */
export function FireworksSky({ sky, year, seconds, busy = 1 }: { sky: Sky; year?: number; seconds?: number; busy?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion();
  const { x: [left, right], y: [top, bottom] } = sky;

  useEffect(() => {
    const paper = canvas.current;
    const stage = paper?.parentElement;
    if (!paper || !stage) return;
    const place = (): [number, number] => [left + Math.random() * (right - left), top + Math.random() * (bottom - top)];
    const show = new Fireworks(paper, ({ x, y, color }) => {
      if (!glow.current) return;
      glow.current.style.background = `radial-gradient(60% 70% at ${x * 100}% ${y * 100}%, ${color}, transparent)`;
      if (!still) glow.current.animate([{ opacity: 0.38 }, { opacity: 0 }], { duration: 900, easing: "ease-out" });
    });
    if (weakDevice()) show.density = 0.55;
    const fit = () => show.resize(stage.clientWidth, stage.clientHeight, Math.min(window.devicePixelRatio || 1, 1.5));
    const font = () => getComputedStyle(document.body).getPropertyValue("--font-head") || "sans-serif";
    const writeYear = () => year && show.write(String(year), (left + right) / 2, (top + bottom) / 2, Math.min(stage.clientWidth * (right - left) * 0.36, stage.clientHeight * 0.3), font());
    fit();

    if (still) {
      // Giữ lại một khoảnh khắc đẹp, không có gì chuyển động
      const draw = () => {
        fit();
        for (let index = 0; index < 5; index += 1) show.launch(left + ((index + 0.5) / 5) * (right - left), top + (index % 2 ? 0.2 : 0.7) * (bottom - top));
        for (let frame = 0; frame < 110; frame += 1) show.step(1 / 60);
      };
      draw();
      const watch = new ResizeObserver(draw);
      watch.observe(stage);
      return () => watch.disconnect();
    }

    const resize = new ResizeObserver(fit);
    resize.observe(stage);
    let stop: (() => void) | undefined;
    const run = () => runEffect(() => {
      let [frame, last, next, started, wrote] = [0, 0, 0, 0, 0];
      const pace = watchPace(() => { show.density *= 0.5; });
      const step = (now: number) => {
        started ||= now;
        const over = seconds !== undefined && now - started > seconds * 1000;
        if (over && show.idle) { paper.getContext("2d")!.clearRect(0, 0, paper.width, paper.height); return; }
        frame = requestAnimationFrame(step);
        pace(now);
        if (now >= next && !over) {
          show.launch(...place());
          if (Math.random() < 0.3 * busy) show.launch(...place());
          next = now + (550 + Math.random() * 1100) / busy;
        }
        if (year && !over && now - started > 2200 && now - (wrote || -Infinity) > 21_000) { wrote = now; writeYear(); }
        show.step((now - (last || now)) / 1000);
        last = now;
      };
      frame = requestAnimationFrame(step);
      return () => cancelAnimationFrame(frame);
    });
    const near = new IntersectionObserver(([entry]) => {
      stop?.();
      stop = entry.isIntersecting ? run() : undefined;
    });
    near.observe(stage);
    const onTap = (event: PointerEvent) => {
      if ((event.target as Element).closest("a, button, input")) return;
      const box = stage.getBoundingClientRect();
      show.launch((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
    };
    if (seconds === undefined) stage.addEventListener("pointerdown", onTap);
    return () => {
      stop?.();
      near.disconnect();
      resize.disconnect();
      stage.removeEventListener("pointerdown", onTap);
    };
  }, [still, left, right, top, bottom, year, seconds, busy]);

  return <><canvas ref={canvas} className="fe-sparks" aria-hidden="true" /><span ref={glow} className="fe-glow" aria-hidden="true" /></>;
}
