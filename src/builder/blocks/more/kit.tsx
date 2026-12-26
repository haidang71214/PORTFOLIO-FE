"use client";

import { createElement, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type RefObject } from "react";
import { pictureAt } from "../../picture";
import { isImageSrc } from "../../utils";
import { Pic, useMotion, useSeen, type BlockView } from "../base";

/** Các mẫu của một loại khối, tra theo mã mẫu */
export type Looks = Record<string, BlockView>;

export const vars = (values: Record<string, string | number>) => values as CSSProperties;

/** Vùng chuyển động: is-moving khi được phép động, is-seen khi đã cuộn tới. Không có hai lớp này thì khối đứng yên ở dáng cuối */
export function Stage({ as = "div", className = "", again, children, ...rest }: { as?: "div" | "ul" | "ol" | "dl" | "p" | "figure" | "blockquote"; again?: boolean } & HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  const moving = useMotion();
  const seen = useSeen(ref, !again);
  return createElement(as, { ...rest, ref, className: `${className} ${moving ? "is-moving" : ""} ${seen ? "is-seen" : ""}` }, children);
}

/** Ảnh phẳng, dùng khi một tranh phải lặp lại nhiều lần trong khối */
export function Flat({ src, className = "", width = 960 }: { src?: string | null; className?: string; width?: number }) {
  if (!isImageSrc(src)) return <Pic src={src} className={className} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={pictureAt(src, width)} alt="" className={`pf-pic ${className}`} draggable={false} />;
}

/** Tách câu đầu ra khỏi phần còn lại */
export function firstSentence(text: string): [string, string] {
  const match = /^[\s\S]*?[.!?。！？](?=\s|$|[^\s.!?。！？"”])/.exec(text.trim());
  return match ? [match[0], text.trim().slice(match[0].length).trim()] : [text.trim(), ""];
}

/** Đếm vòng tự động khi khối đang trong màn hình. Người giảm chuyển động thì đứng ở số đầu, đổi bằng tay */
export function useTurn(ref: RefObject<HTMLElement | null>, ms: number, enabled = true): [number, (value: number) => void] {
  const moving = useMotion();
  const seen = useSeen(ref, false);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!moving || !seen || !enabled) return;
    const timer = setInterval(() => setTurn((value) => value + 1), ms);
    return () => clearInterval(timer);
  }, [moving, seen, enabled, ms, turn]);
  return [turn, setTurn];
}

/** Mỗi lượt đổi chỗ hai món, nên không bao giờ có hai ô giống nhau. Trả về số lần đổi và món ở hai mặt của từng ô */
export function trade(slots: number, total: number, turn: number) {
  const order = Array.from({ length: Math.max(slots, total) }, (_, index) => index % total);
  const tiles = order.slice(0, slots).map((item) => ({ flips: 0, faces: [item, item] }));
  const put = (slot: number) => { const tile = tiles[slot]; tile.flips += 1; tile.faces[tile.flips % 2] = order[slot]; };
  if (slots < 2) return tiles;
  for (let step = 0; step < turn; step++) {
    const from = (step * 2 + Math.floor(step / slots)) % slots;
    const spare = total > slots;
    const to = spare ? slots + (step % (total - slots)) : (from + 1 + (step % (slots - 1))) % slots;
    [order[from], order[to]] = [order[to], order[from]];
    put(from);
    if (!spare) put(to);
  }
  return tiles;
}
