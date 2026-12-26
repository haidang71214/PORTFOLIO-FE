"use client";

import { useEffect, useRef } from "react";
import { useMotion, useRender } from "./blocks/base";
import { playMotion } from "./motions";

const REPLAY = "pf-replay";
/** Chạy lại chuyển động của một khối trong trình ghép */
export const replayMotion = (id: string) => document.dispatchEvent(new CustomEvent(REPLAY, { detail: id }));

/**
 * Nằm cuối khối, cho cả khối chuyển động khi cuộn tới.
 * Trước đó khối ở dưới màn hình được giấu, vì vậy chỉ giấu khi chắc chắn sẽ cho hiện lại.
 */
export function BlockMotion({ id, type, look }: { id: string; type: string; look: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const moving = useMotion();
  const { mode } = useRender();
  useEffect(() => {
    const root = ref.current?.parentElement;
    if (!root || !moving) return;
    let stop: (() => void) | undefined;
    const tall = root.offsetHeight > window.innerHeight;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      root.style.opacity = "";
      stop = playMotion(type, root);
    }, { threshold: tall ? 0.08 : 0.25 });
    if (mode === "public" && root.getBoundingClientRect().top > window.innerHeight * 0.8) root.style.opacity = "0";
    observer.observe(root);
    const again = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) return;
      stop?.();
      stop = playMotion(type, root);
    };
    document.addEventListener(REPLAY, again);
    return () => { document.removeEventListener(REPLAY, again); observer.disconnect(); root.style.opacity = ""; stop?.(); };
  }, [id, type, look, moving, mode]);
  return <span ref={ref} hidden />;
}
