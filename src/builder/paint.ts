import { isImageSrc } from "./utils";
import type { LayeredScene } from "./layers";
import type { Design } from "./types";

const COLOR = /^(#[0-9a-f]{6}|none|theme-(text|accent|bg))$/i;
/** Màu trong bản vẽ: mã hex, hoặc theo màu của trang để đổi màu là đổi theo */
export const paint = (value: string | undefined, fallback: string) => {
  const color = value && COLOR.test(value) ? value : fallback;
  return color.startsWith("theme-") ? `var(--pf-${color.slice(6)})` : color;
};

/** Cảnh tự ghép thành các lớp để vẽ */
export const layersOf = ({ w, h, items }: Design): LayeredScene => ({
  width: w, height: h,
  layers: items.flatMap(({ kind, src, x, y, w: wide, h: tall, depth = 0.5, idle, flip, rotate }) =>
    kind === "image" && isImageSrc(src) ? [{ src, box: [x, y, wide, tall] as [number, number, number, number], depth, idle, flip, turn: rotate }] : []),
});
