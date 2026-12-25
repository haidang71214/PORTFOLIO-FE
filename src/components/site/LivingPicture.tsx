"use client";

import { useReducedMotion } from "framer-motion";
import { LayeredPicture } from "@/builder/blocks/layered";
import { LivingLayer } from "@/builder/blocks/living";
import { LAYERED_ART } from "@/builder/layers";
import { pictureAt, pictureSet } from "@/builder/picture";
import { sceneFor } from "@/builder/scenes";

/** Tranh có sẵn của app, chuyển động nhẹ trừ khi người xem đã tắt hiệu ứng */
export function LivingPicture({ src, alt = "", className = "" }: { src: string; alt?: string; className?: string }) {
  const still = useReducedMotion();
  const layered = still ? undefined : LAYERED_ART[src];
  const scene = still || layered ? undefined : sceneFor(src, "");
  return (
    <span className={`st-living ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...(layered ? { src: pictureAt(src, 960) } : { ...pictureSet(src), src })} alt={alt} loading="lazy" draggable={false} />
      {scene && <LivingLayer src={src} scene={scene} />}
      {layered && <LayeredPicture scene={layered} />}
    </span>
  );
}
