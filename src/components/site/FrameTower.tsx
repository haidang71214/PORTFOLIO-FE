"use client";

import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { useLayerDrift } from "@/builder/blocks/layered";
import type { PictureLayer } from "@/builder/layers";

const LAYERS: (Pick<PictureLayer, "depth" | "idle"> & { name: string; src: string })[] = [
  { name: "nen", src: "/art/web/nen.webp", depth: 0.1 },
  { name: "dieu", src: "/art/web/dieu.webp", depth: 0.35, idle: "float" },
  { name: "thap", src: "/art/web/thap.webp", depth: 0.5 },
  { name: "san", src: "/art/web/san.webp", depth: 1 },
];

/** Mọi người cùng ghép một toà tháp bằng khung tranh, đúng việc trang web này làm */
export function FrameTower({ children }: { children: ReactNode }) {
  const art = useRef<HTMLDivElement>(null);
  useLayerDrift(art, LAYERS, !useReducedMotion());
  return (
    <section className="hm-tower">
      <div ref={art} className="hm-art" aria-hidden="true"><div>
        {LAYERS.map(({ name, src }) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={name} src={src} srcSet={name === "dieu" || name === "thap" ? undefined : `${src.replace("/art/", "/art/nho/")} 1200w, ${src} 1536w`} sizes="100vw" alt="" draggable={false} className={`hm-${name}`} fetchPriority="low" />
        ))}
      </div></div>
      <div className="st-wrap hm-copy">{children}</div>
    </section>
  );
}
