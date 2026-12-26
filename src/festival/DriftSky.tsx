"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { runEffect, watchPace, weakDevice } from "@/builder/effects";
import { Drift, type DriftKind } from "./drift";

/** Tuyết, cánh hoa hoặc đèn trời. Chạm vào khung cha thì tung thêm. `seconds` có giá trị thì chỉ rơi chừng ấy giây */
export function DriftSky({ kind, seconds }: { kind: DriftKind; seconds?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const paper = canvas.current;
    const stage = paper?.parentElement;
    if (!paper || !stage) return;
    const show = new Drift(paper, kind, still ? () => show.draw() : undefined);
    if (weakDevice()) show.density = 0.55;
    const fit = () => {
      show.resize(stage.clientWidth, stage.clientHeight, Math.min(window.devicePixelRatio || 1, 1.5));
      if (still) show.step(0);
    };
    const resize = new ResizeObserver(fit);
    resize.observe(stage);
    fit();
    if (still) return () => resize.disconnect();

    let stop: (() => void) | undefined;
    const run = () => runEffect(() => {
      let [frame, last, started] = [0, 0, 0];
      const pace = watchPace(() => { show.density *= 0.5; });
      const step = (now: number) => {
        started ||= now;
        const over = seconds !== undefined && now - started > seconds * 1000;
        if (!over || !show.idle) frame = requestAnimationFrame(step);
        pace(now);
        show.step((now - (last || now)) / 1000, !over);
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
      show.toss(event.clientX - box.left, event.clientY - box.top);
    };
    if (seconds === undefined) stage.addEventListener("pointerdown", onTap);
    return () => {
      stop?.();
      near.disconnect();
      resize.disconnect();
      stage.removeEventListener("pointerdown", onTap);
    };
  }, [still, kind, seconds]);

  return <canvas ref={canvas} className="fe-sparks" aria-hidden="true" />;
}
