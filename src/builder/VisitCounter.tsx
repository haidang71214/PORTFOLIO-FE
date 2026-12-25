"use client";

import { useEffect } from "react";
import { BASE_URL } from "@/constants";
import { statsEndpoint } from "@/constants/endpoints";
import type { Locale } from "@/i18n/core";
import { pageTranslate } from "@/i18n/page-words";
import webStorageClient from "@/utils/webStorageClient";

/** Mở lướt qua chưa tới bấy nhiêu thì chưa tính là xem */
const SETTLE_MS = 2500;
/** Để trang đó rồi đi làm việc khác thì không tính là đang đọc */
const IDLE_MS = 60_000;
/** Gửi dần, vì có máy tắt trang là bỏ luôn lần gửi cuối */
const SEND_EVERY = 10;

function send(path: string, body: unknown) {
  const token = webStorageClient.getToken();
  return fetch(`${BASE_URL}${path}`, {
    method: "POST",
    // Vẫn gửi xong khi người xem đóng trang
    keepalive: true,
    // Có đăng nhập thì server biết đây là chủ trang và không đếm
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  });
}

/** Đếm lượt xem và thời gian đọc từng khối. Không cookie, không lưu ai đã xem */
export function VisitCounter({ slug, lang }: { slug: string; lang: Locale }) {
  useEffect(() => {
    const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (privacy.globalPrivacyControl || navigator.doNotTrack === "1" || window.self !== window.top) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    let active = Date.now();
    let seconds: Record<string, number> = {};
    const onScreen = new Set<string>();
    const stir = () => { active = Date.now(); };
    let ticks = 0;
    const flush = () => {
      if (Object.keys(seconds).length === 0) return;
      void send(statsEndpoint.READ(slug), { seconds }).catch(() => {});
      seconds = {};
    };
    const onHide = () => { if (document.visibilityState === "hidden") flush(); };
    const watch = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting, intersectionRatio, intersectionRect, rootBounds }) => {
      const id = (target as HTMLElement).dataset.id!;
      // Khối dài hơn màn hình thì chỉ cần chiếm nửa màn hình
      const seen = isIntersecting && (intersectionRatio >= 0.5 || intersectionRect.height >= (rootBounds?.height ?? Infinity) / 2);
      if (seen) onScreen.add(id); else onScreen.delete(id);
    }), { threshold: [0, 0.1, 0.25, 0.5, 0.75] });

    const start = setTimeout(async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const answer = await send(statsEndpoint.VISIT(slug), { phone: window.matchMedia("(max-width: 700px)").matches, from: document.referrer });
        if (!answer.ok || !(await answer.json()).data.counted) return;
      } catch { return; }
      document.querySelectorAll<HTMLElement>(".pf-block[data-id]").forEach((block) => watch.observe(block));
      timer = setInterval(() => {
        if (document.visibilityState === "hidden" || Date.now() - active > IDLE_MS) return;
        onScreen.forEach((id) => { seconds[id] = (seconds[id] ?? 0) + 1; });
        ticks += 1;
        if (ticks % SEND_EVERY === 0) flush();
      }, 1000);
    }, SETTLE_MS);
    const moves = ["scroll", "pointermove", "pointerdown", "keydown"] as const;
    moves.forEach((name) => window.addEventListener(name, stir, { passive: true }));
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
      flush();
      watch.disconnect();
      moves.forEach((name) => window.removeEventListener(name, stir));
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [slug]);
  return <p className="pf-counted">{pageTranslate(lang)("Trang này đếm số lượt xem, không lưu bạn là ai.")}</p>;
}
