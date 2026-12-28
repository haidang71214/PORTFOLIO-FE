"use client";

import { useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { LAYERED_ART, type LayeredScene, type PictureLayer } from "../layers";
import type { ProjectData } from "../types";
import { embedUrl, isImageSrc, isPicture, list, str, strings } from "../utils";
import { LayeredPicture } from "./layered";
import { Empty, Go, Marquee, Paragraphs, Pic, Section, useMotion, usePointer, useRender, type BlockView } from "./base";
import { useT } from "@/i18n/page";

export const cover = (project: ProjectData) => project.thumbnail || project.images[0];
export const mainLink = (project: ProjectData) => project.demo_url || project.github_url_fe || project.github_url_be;

function ProjectLinks({ project }: { project: ProjectData }) {
  const t = useT();
  const links = [[project.demo_url, t("Xem bản chạy")], [project.github_url_fe, project.github_url_be ? t("Code giao diện") : t("Xem code")], [project.github_url_be, t("Code máy chủ")]] as const;
  const shown = links.filter(([url]) => url);
  return shown.length ? <p className="pf-links">{shown.map(([url, label]) => <Go key={label} href={url}>{label}</Go>)}</p> : null;
}

export const ProjectText = ({ project }: { project: ProjectData }) => (
  <div>
    <h3 className="pf-h3">{project.title}</h3>
    {project.description && <p>{project.description}</p>}
    {project.tech.length > 0 && <p className="pf-muted">{project.tech.join(", ")}</p>}
    <ProjectLinks project={project} />
  </div>
);

function Spotlight({ projects }: { projects: ProjectData[] }) {
  const [active, setActive] = useState(0);
  const project = projects[Math.min(active, projects.length - 1)];
  return (
    <div className="pf-spot">
      <div className="pf-spot-list">{projects.map((item, index) => <button key={item.id} type="button" aria-pressed={item === project} onClick={() => setActive(index)}>{item.title}</button>)}</div>
      <div key={project.id} className="pf-swap"><Pic src={cover(project)} alt={project.title} className="pf-r169" /><ProjectText project={project} /></div>
    </div>
  );
}

function FollowList({ projects }: { projects: ProjectData[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  usePointer(ref, (x, y, element) => {
    if (float.current) float.current.style.transform = `translate(${(x + 0.5) * element.offsetWidth - 130}px, ${(y + 0.5) * element.offsetHeight - 90}px)`;
  }, () => setActive(null));
  return (
    <ul ref={ref} className="pf-follow">
      {projects.map((project, index) => (
        <li key={project.id} onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}>
          <Pic src={cover(project)} className="pf-follow-inline" />
          <Go href={mainLink(project)} className="pf-follow-name">{project.title}</Go>
          <span className="pf-muted">{project.tech.join(", ")}</span>
        </li>
      ))}
      <div ref={float} className={`pf-follow-pic ${active !== null ? "on" : ""}`} aria-hidden="true"><Pic src={active !== null ? cover(projects[active]) : undefined} /></div>
    </ul>
  );
}

/** Dải kéo ngang: chuột kéo được, điện thoại vuốt như thường */
export function DragRow({ children, className = "", label }: { children: React.ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const down = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse" || !ref.current) return;
    drag.current = { x: event.clientX, left: ref.current.scrollLeft, moved: false };
  };
  const move = (event: ReactPointerEvent) => {
    const row = ref.current;
    if (!drag.current || !row) return;
    const distance = event.clientX - drag.current.x;
    if (!drag.current.moved && Math.abs(distance) > 4) {
      drag.current.moved = true;
      row.setPointerCapture(event.pointerId);
      row.classList.add("is-dragging");
    }
    if (drag.current.moved) row.scrollLeft = drag.current.left - distance;
  };
  const up = () => {
    ref.current?.classList.remove("is-dragging");
    // Giữ cờ tới hết lượt click để kéo xong không mở nhầm link
    setTimeout(() => { drag.current = null; });
  };
  return (
    <div ref={ref} className={`pf-dragrow ${className}`} role="region" aria-label={label} tabIndex={0}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onClickCapture={(event) => { if (drag.current?.moved) { event.preventDefault(); event.stopPropagation(); } }}>
      {children}
    </div>
  );
}

/** Ảnh một bên, chữ một bên, đổi chỗ sau mỗi dự án */
export const Beside = ({ projects }: { projects: ProjectData[] }) => <div className="pf-alt">{projects.map((project) => <article key={project.id}><Pic src={cover(project)} alt={project.title} className="pf-r43" /><ProjectText project={project} /></article>)}</div>;

export const Projects: BlockView = ({ p, v }) => {
  const t = useT();
  const { data: { projects } } = useRender();
  const title = str(p, "title");
  if (!projects.length) return <Empty title={title} what={t("dự án")} />;
  const [first, ...rest] = projects;

  // Người mới thường có một hai dự án: lưới và dải kéo khi đó để trống nửa trang
  if (projects.length === 1 && ["grid", "masonry", "drag"].includes(v)) return <Section title={title}><Beside projects={projects} /></Section>;
  if (v === "spotlight") return <Section title={title}><Spotlight projects={projects} /></Section>;
  if (v === "follow") return <Section title={title}><FollowList projects={projects} /></Section>;
  if (v === "drag" && projects.length > 2) return <Section title={title} className="pf-bleed"><DragRow label={title || t("Dự án")}>{projects.map((project) => <article key={project.id} className="pf-drag-card"><Pic src={cover(project)} alt={project.title} className="pf-r43" /><ProjectText project={project} /></article>)}</DragRow></Section>;
  if (v === "stack") return <Section title={title}><div className="pf-stack">{projects.map((project, index) => <article key={project.id} style={{ "--i": index } as CSSProperties}><ProjectText project={project} /><Pic src={cover(project)} alt={project.title} /></article>)}</div></Section>;
  if (v === "feature") return <Section title={title}><article className="pf-feature"><Pic src={cover(first)} alt={first.title} className="pf-r219" /><ProjectText project={first} /></article>{rest.length === 1 ? <Beside projects={rest} /> : rest.length > 1 && <ul className={`pf-grid ${rest.length === 2 ? "pf-grid-2" : ""}`}>{rest.map((project) => <li key={project.id}>{cover(project) && <Pic src={cover(project)} alt={project.title} className="pf-r43 pf-gap-small" />}<ProjectText project={project} /></li>)}</ul>}</Section>;
  if (v === "rows") return <Section title={title}><ul className="pf-prows">{projects.map((project) => <li key={project.id}><Pic src={cover(project)} alt={project.title} className="pf-r43" /><ProjectText project={project} /></li>)}</ul></Section>;
  if (v === "alternating") return <Section title={title}><Beside projects={projects} /></Section>;
  if (v === "masonry" && projects.length > 2) return <Section title={title}><ul className="pf-masonry">{projects.map((project, index) => <li key={project.id}><Pic src={cover(project)} alt={project.title} className={["pf-r45", "pf-r43", "pf-r11"][index % 3]} /><ProjectText project={project} /></li>)}</ul></Section>;
  if (v === "list") return <Section title={title}><ul className="pf-plist">{projects.map((project) => <li key={project.id}><h3 className="pf-h3">{project.title}</h3><p>{project.description}</p><ProjectLinks project={project} /></li>)}</ul></Section>;
  return <Section title={title}><ul className={`pf-grid ${projects.length % 3 !== 0 && projects.length % 2 === 0 ? "pf-grid-2" : ""}`}>{projects.map((project) => <li key={project.id} className="pf-pcard"><Pic src={cover(project)} alt={project.title} className="pf-r43" /><ProjectText project={project} /></li>)}</ul></Section>;
};

// ── Thư viện ảnh ──────────────────────────────────────────────────────
function Coverflow({ images }: { images: string[] }) {
  const t = useT();
  const [active, setActive] = useState(Math.floor((images.length - 1) / 2));
  const start = useRef<number | null>(null);
  const go = (step: number) => setActive((value) => Math.min(images.length - 1, Math.max(0, value + step)));
  return (
    <div className="pf-flow" onPointerDown={(event) => { start.current = event.clientX; }}
      onPointerUp={(event) => { const moved = event.clientX - (start.current ?? event.clientX); start.current = null; if (Math.abs(moved) > 30) go(moved < 0 ? 1 : -1); }}>
      <div className="pf-flow-stage">
        {images.map((image, index) => {
          const offset = index - active;
          const side = Math.sign(offset);
          return <div key={index} className="pf-flow-item" aria-hidden={offset !== 0} style={{ transform: `translateX(${offset * 42 + side * 18}%) translateZ(${offset ? -140 : 0}px) rotateY(${side * -48}deg)`, zIndex: 20 - Math.abs(offset), opacity: Math.abs(offset) > 3 ? 0 : 1 }}><Pic src={image} alt={t("Ảnh {}", index + 1)} /></div>;
        })}
      </div>
      <Stepper index={active} count={images.length} go={go} />
    </div>
  );
}

function Stepper({ index, count, go }: { index: number; count: number; go: (step: number) => void }) {
  const t = useT();
  return (
    <div className="pf-steps">
      <button type="button" className="pf-btn pf-btn-soft" onClick={() => go(-1)}>{t("Lùi")}</button>
      <span className="pf-muted" aria-live="polite">{t("{} trên {}", index + 1, count)}</span>
      <button type="button" className="pf-btn pf-btn-soft" onClick={() => go(1)}>{t("Tiếp")}</button>
    </div>
  );
}

function SwipeDeck({ images }: { images: string[] }) {
  const t = useT();
  const [top, setTop] = useState(0);
  const [shift, setShift] = useState(0);
  const [leaving, setLeaving] = useState(0);
  const start = useRef<{ x: number; time: number } | null>(null);
  const moving = useMotion();
  const count = images.length;
  const throwCard = (side: number) => {
    if (leaving) return;
    if (!moving) { setTop((value) => (value + 1) % count); setShift(0); return; }
    setLeaving(side);
    setTimeout(() => { setTop((value) => (value + 1) % count); setLeaving(0); setShift(0); }, 220);
  };
  const end = (event: ReactPointerEvent) => {
    if (!start.current) return;
    const distance = event.clientX - start.current.x;
    const speed = Math.abs(distance) / Math.max(1, event.timeStamp - start.current.time);
    start.current = null;
    if (Math.abs(distance) > 90 || (speed > 0.4 && Math.abs(distance) > 20)) throwCard(Math.sign(distance));
    else setShift(0);
  };
  return (
    <div className="pf-deck">
      <div className="pf-deck-stage">
        {images.slice(0, 12).map((image, index) => {
          const depth = (index - top + count) % count;
          if (depth > 3) return null;
          const isTop = depth === 0;
          const x = isTop ? (leaving ? leaving * 520 : shift) : 0;
          return (
            <div key={index} className={`pf-deck-card ${isTop && start.current ? "is-held" : ""}`} aria-hidden={!isTop}
              style={{ zIndex: 10 - depth, opacity: isTop && leaving ? 0 : 1, transform: isTop ? `translateX(${x}px) rotate(${x / 22}deg)` : `translateY(${depth * 10}px) rotate(${depth % 2 ? 2.5 * depth : -2.5 * depth}deg)` }}
              onPointerDown={isTop ? (event) => { event.currentTarget.setPointerCapture(event.pointerId); start.current = { x: event.clientX, time: event.timeStamp }; } : undefined}
              onPointerMove={isTop ? (event) => { if (start.current) setShift(event.clientX - start.current.x); } : undefined}
              onPointerUp={isTop ? end : undefined} onPointerCancel={isTop ? end : undefined}>
              <Pic src={image} alt={t("Ảnh {}", index + 1)} />
            </div>
          );
        })}
      </div>
      <div className="pf-steps"><span className="pf-muted" aria-live="polite">{t("{} trên {}", top + 1, count)}</span><button type="button" className="pf-btn pf-btn-soft" onClick={() => throwCard(1)}>{t("Ảnh tiếp theo")}</button></div>
    </div>
  );
}

export const Gallery: BlockView = ({ p, v }) => {
  const t = useT();
  const { mode } = useRender();
  const chosen = strings(p, "images").filter(isPicture);
  const title = str(p, "title");
  if (!chosen.length && mode === "public") return null;
  const images = chosen.length ? chosen : ["", "", "", "", ""];
  const pic = (image: string, index: number, className = "") => <Pic key={index} src={image} alt={t("Ảnh {}", index + 1)} className={className} />;
  if (v === "drift") return <Section title={title} className="pf-bleed"><Marquee seconds={images.length * 8} label={title}>{images.map((image, index) => pic(image, index, "pf-drift-pic"))}</Marquee></Section>;
  if (v === "coverflow") return <Section title={title}><Coverflow images={images} /></Section>;
  if (v === "swipe") return <Section title={title}><SwipeDeck images={images} /></Section>;
  if (v === "strip") return <Section title={title} className="pf-bleed"><DragRow label={title || t("Ảnh")} className="pf-strip">{images.map((image, index) => pic(image, index))}</DragRow></Section>;
  if (v === "masonry") return <Section title={title}><div className="pf-masonry">{images.map((image, index) => pic(image, index, isPicture(image) ? "pf-natural" : ["pf-r45", "pf-r43", "pf-r11"][index % 3]))}</div></Section>;
  return <Section title={title}><div className={v === "mosaic" ? "pf-mosaic" : v === "framed" ? "pf-frames" : `pf-photos ${images.length % 3 === 0 ? "" : images.length % 4 === 0 ? "pf-count-4" : images.length % 2 === 0 ? "pf-count-2" : ""}`}>{images.map((image, index) => v === "framed" ? <div key={index}>{pic(image, index, "pf-r45")}</div> : pic(image, index, v === "grid" ? "pf-r11" : ""))}</div></Section>;
};

// ── Bài phân tích dự án ───────────────────────────────────────────────
export const CaseStudy: BlockView = ({ p, v }) => {
  const t = useT();
  const title = str(p, "title");
  const parts = [[t("Vấn đề"), str(p, "problem")], [t("Cách làm"), str(p, "solution")], [t("Kết quả"), str(p, "result")]].filter(([, text]) => text);
  const image = str(p, "image");
  if (v === "steps") return <Section title={title}>{image && <Pic src={image} className="pf-r219" />}<ol className="pf-steplist">{parts.map(([name, text]) => <li key={name}><h3 className="pf-h3">{name}</h3><Paragraphs text={text} /></li>)}</ol></Section>;
  if (v === "split") return <Section title={title}><div className="pf-two"><div className="pf-card"><h3 className="pf-h3">{t("Vấn đề")}</h3><Paragraphs text={str(p, "problem")} /></div><div className="pf-panel"><h3 className="pf-h3">{t("Cách làm")}</h3><Paragraphs text={str(p, "solution")} /></div></div>{str(p, "result") && <Paragraphs text={str(p, "result")} className="pf-lede pf-gap-top" />}</Section>;
  if (v === "results") return <Section className="pf-two"><div>{title && <h2 className="pf-h2">{title}</h2>}<p className="pf-result">{str(p, "result")}</p></div><div><h3 className="pf-h3">{t("Vấn đề")}</h3><Paragraphs text={str(p, "problem")} /><h3 className="pf-h3 pf-gap-top">{t("Cách làm")}</h3><Paragraphs text={str(p, "solution")} /></div></Section>;
  return <Section title={title} narrow><Pic src={image} className="pf-r169" />{parts.map(([name, text]) => <div key={name} className="pf-gap-top"><h3 className="pf-h3">{name}</h3><Paragraphs text={text} /></div>)}</Section>;
};

// ── Video ─────────────────────────────────────────────────────────────
export function Video({ url, name }: { url: string; name: string }) {
  const t = useT();
  const { mode, still } = useRender();
  const embed = embedUrl(url);
  // Video không vào được giấy, để lại đường link
  if (embed && still) return <a className="pf-pic pf-ph pf-r169 pf-video-ph" href={url}><span>{name || "Video"}<br />{url}</span></a>;
  if (!embed || mode === "thumb") return <span className="pf-pic pf-ph pf-r169 pf-video-ph">{mode === "edit" && <span>{t("Dán link YouTube hoặc Vimeo")}</span>}</span>;
  return <iframe className="pf-pic pf-r169" src={embed} title={name || "Video"} loading="lazy" allow="fullscreen; picture-in-picture; encrypted-media" allowFullScreen />;
}

export const Videos: BlockView = ({ p, v }) => {
  const { mode } = useRender();
  const title = str(p, "title");
  const videos = list(p).filter((item) => mode !== "public" || embedUrl(item.url ?? ""));
  if (!videos.length) return null;
  const [first] = videos;
  if (v === "split") return <Section className="pf-two pf-two-wide"><Video url={first.url ?? ""} name={first.name ?? ""} /><div>{title && <h2 className="pf-h2">{title}</h2>}<Paragraphs text={str(p, "body")} /></div></Section>;
  if (v === "cards") return <Section title={title}><ul className="pf-grid">{videos.map((video, index) => <li key={index}><Video url={video.url ?? ""} name={video.name ?? ""} />{video.name && <h3 className="pf-h3">{video.name}</h3>}</li>)}</ul></Section>;
  return <Section title={title}><Video url={first.url ?? ""} name={first.name ?? ""} /></Section>;
};

// ── Ảnh trước và sau ──────────────────────────────────────────────────
export const BeforeAfter: BlockView = ({ p, v }) => {
  const t = useT();
  const { mode } = useRender();
  const [at, setAt] = useState(50);
  const before = str(p, "before");
  const after = str(p, "after");
  if (mode === "public" && !(before && after)) return null;
  const title = str(p, "title");
  if (v === "side") return <Section title={title}><div className="pf-two"><figure><Pic src={before} alt={t("Trước")} className="pf-r43" /><figcaption>{t("Trước")}</figcaption></figure><figure><Pic src={after} alt={t("Sau")} className="pf-r43" /><figcaption>{t("Sau")}</figcaption></figure></div></Section>;
  return (
    <Section title={title}>
      <div className="pf-compare" style={{ "--at": `${at}%` } as CSSProperties}>
        <Pic src={after} alt={t("Sau")} className="pf-r169" />
        <div className="pf-compare-top"><Pic src={before} alt={t("Trước")} className="pf-r169" /></div>
        <input type="range" min={0} max={100} value={at} aria-label={t("Kéo để so sánh ảnh trước và sau")} onChange={(event) => setAt(Number(event.target.value))} />
        <span className="pf-compare-bar" aria-hidden="true" />
      </div>
    </Section>
  );
};

// ── Tranh nhiều lớp ───────────────────────────────────────────────────
export const LayeredArt: BlockView = ({ p, v }) => {
  const t = useT();
  const moving = useMotion();
  const sources = list(p).filter((item) => isImageSrc(item.image)).map((item) => `${item.idle ?? ""} ${item.image}`).join("\n");
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const scene = useMemo<LayeredScene>(() => {
    const layers = sources ? sources.split("\n").map((line) => line.split(" ")) : [];
    return {
      ...(size ?? { width: 3, height: 2 }),
      layers: layers.map(([idle, src], index) => ({ src, idle: (idle || undefined) as PictureLayer["idle"], depth: layers.length > 1 ? index / (layers.length - 1) : 0.4 })),
    };
  }, [sources, size]);
  const title = str(p, "title");
  // Chưa có ảnh thì cho xem tranh mẫu, trang công khai thì ẩn
  const { mode } = useRender();
  if (!scene.layers.length && mode === "public") return null;
  // Một tranh có sẵn đã tách lớp thì dùng luôn các lớp của nó
  const whole = scene.layers.length === 1 && LAYERED_ART[scene.layers[0].src] ? scene.layers[0].src : "";
  const picture = whole ? <Pic src={whole} className="pf-diorama" /> : scene.layers.length ? (
    <span className="pf-pic pf-art pf-diorama" style={{ aspectRatio: `${scene.width} / ${scene.height}` }}>
      <span>
        {scene.layers.map(({ src }, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={index} src={src} alt="" draggable={false} onLoad={index ? undefined : ({ currentTarget: { naturalWidth: width, naturalHeight: height } }) => width && setSize({ width, height })} />
        ))}
        {moving && <LayeredPicture scene={scene} />}
      </span>
    </span>
  ) : <Pic src="/art/pho-hoi-an.webp" className="pf-diorama" />;
  const note = !scene.layers.length && mode === "edit" ? t("Đây là tranh mẫu. Thêm lớp ảnh của bạn thì khối này mới hiện trên link công khai.") : title;
  const figure = <figure>{picture}{note && <figcaption>{note}</figcaption>}</figure>;
  return v === "full" ? <div className="pf-diorama-full">{figure}</div> : <Section>{figure}</Section>;
};
