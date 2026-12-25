"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { runEffect, watchPace } from "../effects";
import { halfLayer, pictureAt } from "../picture";
import type { LayeredScene, PictureLayer } from "../layers";

/** Lớp gần nhất trôi tối đa bấy nhiêu phần bề ngang tranh */
const REACH = 0.024;
const FRAME_MS = 1000 / 40;

const idleOf = (kind: PictureLayer["idle"], time: number): [x: number, y: number, turn: number] => {
  if (kind === "float") return [Math.sin(time * 0.7) * 0.005, Math.sin(time * 1.1) * 0.009, Math.sin(time * 0.8) * 1.6];
  if (kind === "ride") return [0, Math.abs(Math.sin(time * 3.1)) * -0.0028, Math.sin(time * 1.5) * 0.25];
  if (kind === "breathe") return [0, Math.sin(time * 1.5) * 0.002, 0];
  if (kind === "drift") return [Math.sin(time * 0.12) * 0.012, 0, 0];
  return [0, 0, 0];
};

/**
 * Các lớp trôi lệch nhau theo chuột, theo cuộn trang, và tự trôi rất chậm.
 * Phần tử con đầu tiên của `ref` là sân khấu, mỗi con của nó là một lớp.
 */
export function useLayerDrift(ref: RefObject<HTMLElement | null>, layers: Pick<PictureLayer, "depth" | "idle">[], on = true) {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "120px" });
    observer.observe(root);
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    const root = ref.current;
    if (!root || !near || !on) return;
    return runEffect(() => {
      const stage = root.firstElementChild as HTMLElement;
      const pictures = Array.from(stage.children) as HTMLElement[];
      const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      let [aimX, aimY, x, y, frame, last] = [0, 0, 0, 0, 0, 0];
      const follow = (event: PointerEvent) => {
        const box = root.getBoundingClientRect();
        aimX = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width - 0.5) * 2));
        aimY = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height - 0.5) * 2));
      };
      if (mouse) window.addEventListener("pointermove", follow, { passive: true });
      // Máy không theo kịp thì các lớp dừng ngay tại chỗ, tranh vẫn đủ
      const pace = watchPace(() => cancelAnimationFrame(frame));
      const step = (now: number) => {
        frame = requestAnimationFrame(step);
        pace(now);
        if (now - last < FRAME_MS - 2) return;
        const pull = 1 - Math.exp(-Math.min(now - last, 100) / 260);
        last = now;
        const time = now / 1000;
        const box = root.getBoundingClientRect();
        const scroll = Math.max(-1, Math.min(1, (box.top + box.height / 2) / window.innerHeight * 2 - 1));
        x += (aimX * 0.75 - x) * pull;
        y += (aimY * 0.4 - y) * pull;
        const reach = stage.clientWidth * REACH;
        const slow = Math.sin(time * 0.35) * (mouse ? 0.25 : 0.7);
        pictures.forEach((picture, index) => {
          const { depth, idle } = layers[index];
          const [restX, restY, turn] = idleOf(idle, time + index);
          const moveX = -(x + slow) * depth * reach + restX * stage.clientWidth;
          const moveY = (scroll * 0.5 - y) * depth * reach + restY * stage.clientWidth;
          picture.style.transform = `translate3d(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px, 0) rotate(${turn.toFixed(3)}deg)`;
        });
      };
      frame = requestAnimationFrame(step);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", follow);
      };
    });
  }, [ref, near, on, layers]);
  return near;
}

export function LayeredPicture({ scene }: { scene: LayeredScene }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [loaded, setLoaded] = useState(0);
  const { width, height, layers } = scene;
  const near = useLayerDrift(ref, layers);
  const [small, setSmall] = useState<boolean>();
  // Khung hẹp dùng bản lớp bằng nửa kích thước, bớt ba phần tư bộ nhớ
  useEffect(() => {
    if (near) setSmall((now) => now ?? (ref.current?.clientWidth ?? 0) * Math.min(window.devicePixelRatio || 1, 1.5) <= 900);
  }, [near]);

  return (
    <span ref={ref} className={`pf-layers ${loaded >= layers.length ? "is-ready" : ""}`} aria-hidden="true">
      <span style={{ aspectRatio: `${width} / ${height}`, width: `max(100cqw, ${((width / height) * 100).toFixed(3)}cqh)` }}>
        {small !== undefined ? layers.map(({ src, box }, index) => {
          const [left, top, wide, tall] = box ?? [0, 0, width, height];
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={`${index}${src}`} src={small ? halfLayer(src) : pictureAt(src, 2000)} alt="" draggable={false} onLoad={() => setLoaded((count) => count + 1)}
              style={{ left: `${(left / width) * 100}%`, top: `${(top / height) * 100}%`, width: `${(wide / width) * 100}%`, height: `${(tall / height) * 100}%`, objectFit: box ? "fill" : "cover" }} />
          );
        }) : null}
      </span>
    </span>
  );
}
