"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { X } from "@/components/site/icons";
import { useT } from "@/i18n";

export interface TourStep { id: string; name: string; text: string; /** Bộ chọn CSS của chỗ cần chỉ vào */ target: string; body?: ReactNode }

interface Box { left: number; top: number; width: number; height: number }
const GAP = 14;
const EDGE = 10;
const within = (value: number, max: number) => Math.max(EDGE, Math.min(value, max - EDGE));

function boxOf(element: Element | null): Box | null {
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  const left = Math.max(4, rect.left - 4);
  const top = Math.max(4, rect.top - 4);
  const width = Math.min(window.innerWidth - 4, rect.right + 4) - left;
  const height = Math.min(window.innerHeight - 4, rect.bottom + 4) - top;
  return width > 0 && height > 0 ? { left, top, width, height } : null;
}

/** Đặt thẻ ở phía còn đủ chỗ quanh nơi đang chỉ, không đủ phía nào thì nép về đầu bên kia màn hình */
function place(box: Box | null, width: number, height: number) {
  const [w, h] = [window.innerWidth, window.innerHeight];
  if (!box) return { left: (w - width) / 2, top: within((h - height) / 2, h - height) };
  const right = box.left + box.width + GAP;
  const below = box.top + box.height + GAP;
  const left = within(box.left, w - width);
  const top = within(box.top, h - height);
  if (right + width <= w - EDGE) return { left: right, top };
  if (box.left - GAP - width >= EDGE) return { left: box.left - GAP - width, top };
  if (below + height <= h - EDGE) return { left, top: below };
  if (box.top - GAP - height >= EDGE) return { left, top: box.top - GAP - height };
  return { left: w < 900 ? (w - width) / 2 : w - width - 2 * EDGE, top: box.top + box.height / 2 > h / 2 ? EDGE : h - height - EDGE };
}

/** Dắt người mới đi từng bước, chỉ thẳng vào nút thật. Phần đang chỉ vẫn bấm được như thường */
export function Tour({ step, index, total, next, onBack, onNext, onClose }: {
  step: TourStep;
  index: number;
  total: number;
  /** Chữ trên nút đi tiếp, bỏ trống khi người dùng phải tự bấm vào chỗ đang chỉ */
  next?: string;
  onBack?: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const t = useT();
  const card = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [spot, setSpot] = useState<{ left: number; top: number } | null>(null);

  // Bảng trượt, trang cuộn, ảnh tải xong đều làm chỗ đang chỉ dời đi, nên phải dò theo từng khung hình
  useLayoutEffect(() => {
    let seen = "";
    let shown = false;
    let timer = 0;
    const follow = () => {
      const target = document.querySelector(step.target);
      if (target && !shown) {
        shown = true;
        target.scrollIntoView({ block: "nearest" });
      }
      const now = boxOf(target);
      const { offsetWidth: width, offsetHeight: height } = card.current!;
      const key = JSON.stringify([now, width, height, window.innerWidth, window.innerHeight]);
      if (key !== seen) {
        seen = key;
        setBox(now);
        setSpot(place(now, width, height));
      }
      timer = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(timer);
  }, [step.target]);

  // Thẻ chưa có chỗ thì đang ẩn, focus vào lúc đó không ăn
  const placed = !!spot;
  useEffect(() => { if (placed) card.current?.focus({ preventScroll: true }); }, [placed, step.id]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
      event.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  return (
    <>
      <div className={`ed-tour-spot ${box ? "" : "is-lost"}`} style={box ?? undefined} aria-hidden="true" />
      <div ref={card} className="ed-tour" role="dialog" aria-labelledby="ed-tour-name" aria-describedby="ed-tour-text" tabIndex={-1} style={spot ?? { visibility: "hidden" }}>
        <div className="ed-tour-head">
          <small>{t("Bước {} trên {}", index + 1, total)}</small>
          <button type="button" className="ed-icon" aria-label={t("Đóng hướng dẫn")} onClick={onClose}><X size={16} /></button>
        </div>
        <h2 id="ed-tour-name">{step.name}</h2>
        <p id="ed-tour-text">{step.text}</p>
        {step.body}
        {(onBack || next) && (
          <div className="ed-tour-end">
            {onBack && <button type="button" className="ed-btn" onClick={onBack}>{t("Quay lại")}</button>}
            {next && <button type="button" className={`ed-btn ${step.body ? "" : "ed-main"}`} onClick={onNext}>{next}</button>}
          </div>
        )}
      </div>
    </>
  );
}
