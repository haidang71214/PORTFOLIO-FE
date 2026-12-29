"use client";

import { type CSSProperties, createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { ImageIcon } from "lucide-react";
import type { Block, CustomComponent, Design, PortfolioData } from "../types";
import { sceneFor } from "../scenes";
import { initials, isImageSrc, isPicture, safeHref, sceneIdOf } from "../utils";
import { layersOf, paint } from "../paint";
import { pictureAt, pictureSet } from "../picture";
import { LAYERED_ART } from "../layers";
import { LayeredPicture } from "./layered";
import { LivingLayer } from "./living";
import { useT } from "@/i18n/page";

export interface RenderContext {
  /** public: người ngoài xem, edit: trong trình ghép, thumb: ảnh xem thử đứng yên */
  mode: "public" | "edit" | "thumb";
  data: PortfolioData;
  /** Hồ sơ cộng phần người dùng nhập thẳng trên trang, cho khối CV */
  page: PortfolioData;
  components: Record<string, CustomComponent>;
  nav: { id: string; label: string }[];
  /** Bản in: mọi thứ đứng yên và hiện đủ */
  still?: boolean;
  /** Người dùng tắt chuyển động của khối này */
  calm?: boolean;
  /** Lựa chọn chuyển động cho cả trang */
  animate?: string;
}

export const RenderCtx = createContext<RenderContext | null>(null);

/** Cách ảnh trong khối chuyển động, người dùng chọn cho từng khối */
export const ArtCtx = createContext({ art: "", frame: "" });

export function useRender(): RenderContext {
  const context = useContext(RenderCtx);
  if (!context) throw new Error("Khối phải nằm trong PageView");
  return context;
}

export type BlockView = (props: { block: Block; p: Block["props"]; v: string }) => ReactNode;

// ── Mảnh ghép dùng chung ──────────────────────────────────────────────
export function Section({ title, narrow, className = "", children }: { title?: string; narrow?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={`pf-sec ${narrow ? "pf-narrow" : ""} ${className}`}>
      {title && <h2 className="pf-h2">{title}</h2>}
      {children}
    </div>
  );
}

/** Khối danh sách chưa có mục nào. Trong trình ghép, bấm vào khối là bảng nhập mở ra */
export function Empty({ title, what }: { title?: string; what: string }) {
  const t = useT();
  const { mode } = useRender();
  if (mode === "public") return null;
  return (
    <Section title={title}>
      <p className="pf-empty">{t("Chưa có {}. Bấm vào khối này để nhập ngay tại đây.", what)}<span>{t("Thêm {}", what)}</span></p>
    </Section>
  );
}

/** Cảnh người dùng tự ghép */
export function ScenePicture({ design, className = "", label }: { design: Design; className?: string; label?: string }) {
  const moving = useMotion();
  const { mode, still } = useRender();
  const scene = useMemo(() => layersOf(design), [design]);
  return (
    <span className={`pf-pic pf-art pf-scene-art ${className}`} role={label ? "img" : undefined} aria-label={label} style={{ "--scene-shape": `${design.w} / ${design.h}`, ...(design.bg && design.bg !== "none" && { background: paint(design.bg, "none") }) } as CSSProperties}>
      <span><LayeredPicture scene={scene} moving={moving && mode !== "thumb" && !still} alone /></span>
    </span>
  );
}

/** Bề rộng thật cần tải: ảnh bị cắt cho vừa khung thì phần hiện ra được phóng theo cạnh dài hơn */
const widthNeeded = (picture: HTMLImageElement) => {
  const { clientWidth, clientHeight, naturalWidth, naturalHeight } = picture;
  if (!naturalHeight || getComputedStyle(picture).objectFit !== "cover") return clientWidth;
  return Math.ceil(Math.max(clientWidth, clientHeight * naturalWidth / naturalHeight));
};

/** Trình duyệt chọn bản ảnh theo bề ngang khung nên khung cao sẽ nhận bản quá nhỏ và bị mờ. Đo lại rồi xin bản lớn hơn */
function sharpen(picture: HTMLImageElement | null) {
  if (!picture?.srcset) return;
  let asked = 0;
  const check = () => {
    const width = widthNeeded(picture);
    if (width <= Math.max(asked, picture.clientWidth)) return;
    asked = width;
    picture.sizes = `${width}px`;
  };
  if (picture.complete) check();
  picture.addEventListener("load", check);
  const observer = new ResizeObserver(check);
  observer.observe(picture);
  return () => { picture.removeEventListener("load", check); observer.disconnect(); };
}

export function Pic({ src, alt = "", className = "", label }: { src?: string | null; alt?: string; className?: string; label?: string }) {
  const t = useT();
  const { mode, still, components } = useRender();
  const { art, frame } = useContext(ArtCtx);
  const moving = useMotion();
  const scene = components[sceneIdOf(src) ?? ""]?.design;
  if (scene?.scene) return <ScenePicture design={scene} className={`${frame ? `pf-frame-${frame}` : ""} ${className}`} label={alt || undefined} />;
  if (isImageSrc(src)) {
    const layered = moving && !art ? LAYERED_ART[src] : undefined;
    const scene = moving && !layered ? sceneFor(src, art) : undefined;
    // eslint-disable-next-line @next/next/no-img-element
    const picture = <img ref={sharpen} className={scene || layered || frame ? "" : `pf-pic ${className}`} {...(mode === "thumb" ? { src: pictureAt(src, 480) } : layered ? { src: pictureAt(src, 960) } : { ...pictureSet(src), src })} alt={alt} loading={mode === "public" && !still ? "lazy" : undefined} draggable={false} />;
    if (!scene && !layered && !frame) return picture;
    return (
      <span className={`pf-pic pf-art ${frame ? `pf-frame-${frame}` : ""} ${className}`}>
        <span>{picture}{scene && <LivingLayer src={src} scene={scene} />}{layered && <LayeredPicture scene={layered} />}</span>
      </span>
    );
  }
  return (
    <span className={`pf-pic pf-ph ${className}`} aria-hidden="true">
      {mode === "edit" && <><ImageIcon size={22} /><span>{label ?? t("Chưa có ảnh")}</span></>}
    </span>
  );
}

/** Ảnh chân dung, chưa có ảnh thì hiện chữ cái đầu của tên */
export function Portrait({ src, name, className = "" }: { src?: string | null; name: string; className?: string }) {
  const t = useT();
  if (isPicture(src)) return <Pic src={src} alt={t("Ảnh của {}", name)} className={className} />;
  return <span className={`pf-pic pf-initials ${className}`} aria-hidden="true"><span>{initials(name)}</span></span>;
}

export function Go({ href, className = "", children, label }: { href?: string | null; className?: string; children: ReactNode; label?: string }) {
  const url = safeHref(href);
  if (!url) return <span className={className}>{children}</span>;
  const outside = /^https?:/i.test(url);
  return (
    <a className={className} href={url} aria-label={label} {...(outside && { target: "_blank", rel: "noopener noreferrer" })}>
      {children}
    </a>
  );
}

/** Nút chỉ hiện khi có chữ, và có link (trong trình ghép thì hiện luôn để còn sửa) */
export function Action({ href, children, className = "" }: { href?: string; children?: string; className?: string }) {
  const { mode } = useRender();
  if (!children || (mode === "public" && !safeHref(href))) return null;
  return <Go href={href} className={`pf-btn ${className}`}>{children}</Go>;
}

export const Paragraphs = ({ text, className = "" }: { text: string; className?: string }) => (
  <div className={`pf-prose ${className}`}>
    {text.split(/\n+/).filter(Boolean).map((line, index) => <p key={index}>{line}</p>)}
  </div>
);

export const splitList = (value?: string) => (value ?? "").split(",").map((item) => item.trim()).filter(Boolean);

// ── Chuyển động ───────────────────────────────────────────────────────
const REDUCED = "(prefers-reduced-motion: reduce)";
const watchReduced = (notify: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
/** Máy người đang xem có bật giảm chuyển động không */
export const useReduced = () => useSyncExternalStore(watchReduced, () => window.matchMedia(REDUCED).matches, () => false);

/** Có nên cho chuyển động không: tắt với ảnh xem thử và người chọn giảm chuyển động */
export function useMotion(): boolean {
  const { mode, still, calm } = useRender();
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    if (mode === "thumb" || still) return;
    const query = window.matchMedia(REDUCED);
    const update = () => setAllowed(!query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [mode, still]);
  return allowed && !calm;
}

/** true từ lúc phần tử cuộn vào màn hình */
export function useSeen<T extends Element>(ref: RefObject<T | null>, once = true): boolean {
  const { still = false } = useRender();
  const [seen, setSeen] = useState(still);
  useEffect(() => {
    const element = ref.current;
    if (!element || still) return;
    const observer = new IntersectionObserver(([entry]) => {
      setSeen(entry.isIntersecting);
      if (entry.isIntersecting && once) observer.disconnect();
    }, { threshold: 0.2 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, once, still]);
  return seen;
}

/** Gọi update(0..1) theo quãng phần tử đi qua màn hình, mỗi khung hình một lần */
export function useScrollProgress<T extends HTMLElement>(ref: RefObject<T | null>, enabled: boolean, update: (progress: number, element: T) => void) {
  const latest = useRef(update);
  useEffect(() => { latest.current = update; });
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    let frame = 0;
    const run = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      const view = window.innerHeight;
      const progress = (view * 0.8 - box.top) / (box.height + view * 0.3);
      latest.current(Math.min(1, Math.max(0, progress)), element);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(run); };
    run();
    // capture để bắt cả khung cuộn bên trong trình ghép
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  }, [ref, enabled]);
}

/** Dải chạy ngang không ngừng. Người giảm chuyển động thấy dải đứng yên, kéo tay được */
export function Marquee({ children, reverse, seconds = 30, label }: { children: ReactNode; reverse?: boolean; seconds?: number; label?: string }) {
  const moving = useMotion();
  return (
    <div className={`pf-marquee ${moving ? "is-moving" : ""} ${reverse ? "is-reverse" : ""}`} aria-label={label} role={label ? "group" : undefined}>
      <div className="pf-marquee-track" style={{ animationDuration: `${seconds}s` }}>
        <div className="pf-marquee-set">{children}</div>
        {moving && <>
          <div className="pf-marquee-set" aria-hidden="true" inert>{children}</div>
          <div className="pf-marquee-set" aria-hidden="true" inert>{children}</div>
          <div className="pf-marquee-set" aria-hidden="true" inert>{children}</div>
        </>}
      </div>
    </div>
  );
}

/** Phần tử đi theo chuột khi có chuột thật, dùng transform nên không giật */
export function usePointer<T extends HTMLElement>(ref: RefObject<T | null>, move: (x: number, y: number, element: T) => void, leave: (element: T) => void) {
  const moving = useMotion();
  const handlers = useRef({ move, leave });
  useEffect(() => { handlers.current = { move, leave }; });
  useEffect(() => {
    const element = ref.current;
    if (!element || !moving || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      handlers.current.move((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5, element);
    };
    const onLeave = () => handlers.current.leave(element);
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);
    return () => {
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, [ref, moving]);
}
