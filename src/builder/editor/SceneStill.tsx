"use client";

import { ShapeView } from "../blocks/custom";
import type { Design } from "../types";

/** Cảnh vẽ tĩnh, dùng cho ô xem trước nhỏ */
export function SceneStill({ design }: { design: Design }) {
  return <svg viewBox={`0 0 ${design.w} ${design.h}`} className="ed-scene-still" aria-hidden="true">{design.items.map((item) => <ShapeView key={item.id} shape={item} />)}</svg>;
}
