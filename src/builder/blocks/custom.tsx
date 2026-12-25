"use client";

import { useRef } from "react";
import type { Design, Shape } from "../types";
import { isImageSrc, str } from "../utils";
import { useMotion, useRender, useSeen, type BlockView } from "./base";
import { useT } from "@/i18n/page";

const COLOR = /^(#[0-9a-f]{6}|none|theme-(text|accent|bg))$/i;
/** Màu trong bản vẽ: mã hex, hoặc theo màu của trang để đổi màu là đổi theo */
export const paint = (value: string | undefined, fallback: string) => {
  const color = value && COLOR.test(value) ? value : fallback;
  return color.startsWith("theme-") ? `var(--pf-${color.slice(6)})` : color;
};

export function ShapeView({ shape }: { shape: Shape }) {
  const { x, y, w, h } = shape;
  const turn = shape.rotate ? `rotate(${shape.rotate} ${x + w / 2} ${y + h / 2})` : undefined;
  const common = { fill: paint(shape.fill, "none"), stroke: paint(shape.stroke, "none"), strokeWidth: shape.strokeWidth ?? 0, transform: turn };
  if (shape.kind === "rect") return <rect x={x} y={y} width={w} height={h} rx={shape.radius ?? 0} {...common} />;
  if (shape.kind === "ellipse") return <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} {...common} />;
  if (shape.kind === "line") return <line x1={x} y1={y} x2={x + w} y2={y + h} {...common} strokeLinecap="round" />;
  // Nét vẽ tay lưu trong khung 100x100 rồi kéo giãn theo ô
  if (shape.kind === "path") return <g transform={turn}><svg x={x} y={y} width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio="none" overflow="visible"><path d={/^[\d\s.,MLQCZ-]*$/i.test(shape.d ?? "") ? shape.d : ""} fill={paint(shape.fill, "none")} stroke={paint(shape.stroke, "theme-text")} strokeWidth={shape.strokeWidth ?? 4} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /></svg></g>;
  if (shape.kind === "image") return isImageSrc(shape.src) ? <image href={shape.src} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" transform={turn} /> : <rect x={x} y={y} width={w} height={h} fill="#8886" transform={turn} />;
  const size = shape.fontSize ?? 32;
  const anchor = shape.align ?? "start";
  const left = anchor === "middle" ? x + w / 2 : anchor === "end" ? x + w : x;
  return (
    <text transform={turn} fontSize={size} fontWeight={shape.bold ? 700 : 400} fill={paint(shape.fill, "theme-text")} textAnchor={anchor} fontFamily="var(--pf-heading)">
      {(shape.text ?? "").split("\n").map((line, index) => <tspan key={index} x={left} y={y + size * (0.95 + index * 1.2)}>{line || " "}</tspan>)}
    </text>
  );
}

export function DesignView({ design, label }: { design: Design; label?: string }) {
  return (
    <svg viewBox={`0 0 ${design.w} ${design.h}`} className="pf-design" role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true}>
      {design.bg && design.bg !== "none" && <rect width={design.w} height={design.h} fill={paint(design.bg, "none")} />}
      {(design.items ?? []).map((shape) => <ShapeView key={shape.id} shape={shape} />)}
    </svg>
  );
}

export const Custom: BlockView = ({ p, v }) => {
  const t = useT();
  const { components, mode } = useRender();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref);
  const moving = useMotion();
  const component = components[str(p, "componentId")];
  const motion = str(p, "motion");
  if (!component) return mode === "public" ? null : <div className="pf-sec"><p className="pf-empty">{t("Chọn một component bạn đã vẽ hoặc tải lên ở bảng bên phải.")}</p></div>;
  const label = str(p, "title") || component.name;
  return (
    <div className={`pf-sec pf-custom pf-custom-${v}`}>
      <div ref={ref} className={moving && motion ? `pf-m-${motion} ${seen ? "on" : ""}` : ""}>
        {component.kind === "DESIGN" && component.design
          ? <DesignView design={component.design} label={label} />
          // File tải lên chỉ hiện qua thẻ img: trong đó trình duyệt không chạy script của SVG
          // eslint-disable-next-line @next/next/no-img-element
          : isImageSrc(component.image_url) && <img src={component.image_url} alt={label} loading="lazy" draggable={false} />}
      </div>
    </div>
  );
};
