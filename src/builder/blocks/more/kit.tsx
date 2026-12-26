"use client";

import { createElement, useRef, type CSSProperties, type HTMLAttributes } from "react";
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
  // eslint-disable-next-line react-hooks/refs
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
