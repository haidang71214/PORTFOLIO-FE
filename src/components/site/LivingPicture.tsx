"use client";

import { useReducedMotion } from "framer-motion";
import { LivingLayer } from "@/builder/blocks/living";
import { sceneFor } from "@/builder/scenes";

/** Tranh có sẵn của app, chuyển động nhẹ trừ khi người xem đã tắt hiệu ứng */
export function LivingPicture({ src, alt = "", className = "" }: { src: string; alt?: string; className?: string }) {
  const still = useReducedMotion();
  const scene = still ? undefined : sceneFor(src, "");
  return (
    <span className={`st-living ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} draggable={false} />
      {scene && <LivingLayer src={src} scene={scene} />}
    </span>
  );
}
