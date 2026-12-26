"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { ProjectData } from "../../types";
import { embedUrl, isPicture, list, str, strings } from "../../utils";
import { Empty, Go, Marquee, Paragraphs, Pic, Section, useMotion, usePointer, useRender, useScrollProgress, type BlockView } from "../base";
import { Beside, LayeredArt, ProjectText, Video, cover, mainLink } from "../work";
import { useT } from "@/i18n/page";
import { Flat, Stage, trade, useTurn, vars, type Looks } from "./kit";

type Props = Parameters<BlockView>[0]["p"];

// ── Dự án ─────────────────────────────────────────────────────────────
const withProjects = (View: (props: { projects: ProjectData[]; title: string }) => ReactNode): BlockView => function ProjectLook({ p }) {
  const t = useT();
  const { data: { projects } } = useRender();
  const title = str(p, "title");
  return projects.length ? <View projects={projects} title={title} /> : <Empty title={title} what={t("dự án")} />;
};

const Mosaic = withProjects(({ projects, title }) => <Section title={title}><ul className="pfm-mosaic">{projects.map((project) => <li key={project.id}><Pic src={cover(project)} alt="" /><div><h3><Go href={mainLink(project)}>{project.title}</Go></h3>{project.description && <p>{project.description}</p>}</div></li>)}</ul></Section>);

function ZoomItem({ project }: { project: ProjectData }) {
  const ref = useRef<HTMLElement>(null);
  const moving = useMotion();
  useScrollProgress(ref, moving, (progress, element) => element.style.setProperty("--p", Math.min(1, progress * 1.9).toFixed(3)));
  return <article ref={ref} className={moving ? "is-moving" : ""}><div><Pic src={cover(project)} alt={project.title} /></div><ProjectText project={project} /></article>;
}
const Zoom = withProjects(({ projects, title }) => <Section title={title} className="pf-bleed pfm-zoom">{projects.map((project) => <ZoomItem key={project.id} project={project} />)}</Section>);

const Stories = withProjects(({ projects, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 5000, projects.length > 1);
  const moving = useMotion();
  const at = turn % projects.length;
  const project = projects[at];
  return (
    <Section title={title}><div ref={ref} className={`pfm-stories ${moving ? "is-moving" : ""}`}>
      <div className="pfm-story"><Pic key={project.id} src={cover(project)} alt={project.title} /><div className="pfm-story-bars">{projects.map((item, index) => <button key={item.id} type="button" aria-label={item.title} aria-pressed={index === at} className={index < at ? "is-done" : index === at ? "is-now" : ""} onClick={() => setTurn(index)}><i /></button>)}</div></div>
      <ProjectText key={project.id} project={project} />
    </div></Section>
  );
});

const Slats = withProjects(({ projects, title }) => {
  const [open, setOpen] = useState(0);
  return <Section title={title}><ul className="pfm-slats">{projects.slice(0, 7).map((project, index) => <li key={project.id} className={index === open ? "is-open" : ""} onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(index)}><Pic src={cover(project)} alt="" /><button type="button" aria-expanded={index === open} onClick={() => setOpen(index)}><span>{project.title}</span></button><div inert={index !== open}><h3>{project.title}</h3><p>{project.description}</p><Go href={mainLink(project)} className="pfm-slat-link">{project.tech.join(", ")}</Go></div></li>)}</ul></Section>;
});

const Ring = withProjects(({ projects, title }) => {
  // Ít dự án thì lặp lại cho kín vòng
  const cards = Array.from({ length: Math.max(6, projects.length) }, (_, index) => projects[index % projects.length]).slice(0, 10);
  const moving = useMotion();
  if (!moving && projects.length === 1) return <Section title={title}><Beside projects={projects} /></Section>;
  if (!moving) return <Section title={title}><ul className="pf-grid">{projects.map((project) => <li key={project.id}><Pic src={cover(project)} alt={project.title} className="pf-r43 pf-gap-small" /><ProjectText project={project} /></li>)}</ul></Section>;
  return <Section title={title} className="pf-bleed pfm-ring"><div><div style={vars({ "--n": cards.length })}>{cards.map((project, index) => <figure key={index} aria-hidden={index >= projects.length} style={vars({ "--i": index })}><Flat src={cover(project)} width={480} /><figcaption><Go href={mainLink(project)}>{project.title}</Go></figcaption></figure>)}</div></div></Section>;
});

const Pinned = withProjects(({ projects, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  const [now, setNow] = useState(0);
  useScrollProgress(ref, moving, (progress) => setNow(Math.min(projects.length - 1, Math.floor(progress * projects.length))));
  return <Section title={title}><div ref={ref} className={`pfm-pinned ${moving ? "is-moving" : ""}`}><div aria-hidden="true"><div>{projects.map((project, index) => <Pic key={project.id} src={cover(project)} className={index <= now ? "is-on" : ""} />)}</div></div><ol>{projects.map((project, index) => <li key={project.id} className={index === now ? "is-now" : ""}><Pic src={cover(project)} alt={project.title} className="pf-r43" /><ProjectText project={project} /></li>)}</ol></div></Section>;
});

const Drift = withProjects(({ projects, title }) => {
  const row = (items: ProjectData[]) => items.map((project) => <figure key={project.id}><Pic src={cover(project)} alt={project.title} /><figcaption><Go href={mainLink(project)}>{project.title}</Go></figcaption></figure>);
  return <Section title={title} className="pf-bleed pfm-drift"><Marquee seconds={projects.length * 11} label={title || undefined}>{row(projects)}</Marquee>{projects.length > 2 && <Marquee reverse seconds={projects.length * 13} label={title || undefined}>{row([...projects].reverse())}</Marquee>}</Section>;
});

const Ledger = withProjects(({ projects, title }) => <Section title={title}><ul className="pfm-ledger">{projects.map((project) => <li key={project.id}><Pic src={cover(project)} className="pf-r11" /><h3><Go href={mainLink(project)}>{project.title}</Go></h3><p>{project.description}</p><p className="pf-muted">{project.tech.join(", ")}</p></li>)}</ul></Section>);

/** Ảnh nằm rải trên bàn, nắm vào là kéo đi được */
function DeskCard({ project, index, lift }: { project: ProjectData; index: number; lift: () => number }) {
  const [place, setPlace] = useState({ x: 0, y: 0, z: index });
  const start = useRef<{ x: number; y: number } | null>(null);
  const down = (event: PointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("a")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { x: event.clientX - place.x, y: event.clientY - place.y };
    setPlace((value) => ({ ...value, z: lift() }));
  };
  const move = (event: PointerEvent) => { const from = start.current; if (from) setPlace((value) => ({ ...value, x: event.clientX - from.x, y: event.clientY - from.y })); };
  const up = () => { start.current = null; };
  return <figure style={vars({ "--x": `${place.x}px`, "--y": `${place.y}px`, zIndex: place.z, "--turn": `${[-6, 4, -2, 7, -4, 3][index % 6]}deg`, "--i": index })} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}><Pic src={cover(project)} alt={project.title} /><figcaption><Go href={mainLink(project)}>{project.title}</Go></figcaption></figure>;
}
const Desk = withProjects(({ projects, title }) => {
  const top = useRef(20);
  return <Section title={title}><Stage className="pfm-desk">{projects.slice(0, 9).map((project, index) => <DeskCard key={project.id} project={project} index={index} lift={() => ++top.current} />)}</Stage></Section>;
});

const Posters = withProjects(({ projects, title }) => <Section title={title}><ul className="pfm-posters">{projects.map((project) => <li key={project.id}><h3>{project.title}</h3><Pic src={cover(project)} alt="" /><p>{project.description}</p><Go href={mainLink(project)} className="pfm-poster-foot">{project.tech.join(", ")}</Go></li>)}</ul></Section>);

// ── Thư viện ảnh ──────────────────────────────────────────────────────
const withImages = (View: (props: { images: string[]; title: string; alt: (index: number) => string }) => ReactNode): BlockView => function GalleryLook({ p }) {
  const t = useT();
  const { mode } = useRender();
  const chosen = strings(p, "images").filter(isPicture);
  if (!chosen.length && mode === "public") return null;
  return <View images={chosen.length ? chosen : ["", "", "", "", ""]} title={str(p, "title")} alt={(index) => t("Ảnh {}", index + 1)} />;
};

const SlowShow = withImages(({ images, title, alt }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 5200, images.length > 1);
  const moving = useMotion();
  const at = turn % images.length;
  return <Section title={title} className="pf-bleed"><div ref={ref} className={`pfm-slow ${moving ? "is-moving" : ""}`}>{images.map((image, index) => (index === at || index === (at - 1 + images.length) % images.length) && <div key={index} className={index === at ? "is-on" : ""} aria-hidden={index !== at}><Pic src={image} alt={alt(index)} /></div>)}<div className="pfm-dots">{images.map((_, index) => <button key={index} type="button" aria-label={alt(index)} aria-pressed={index === at} onClick={() => setTurn(index)} />)}</div></div></Section>;
});

const Salon = withImages(({ images, title, alt }) => <Section title={title}><div className="pfm-salon">{images.map((image, index) => <div key={index}><Pic src={image} alt={alt(index)} /></div>)}</div></Section>);

const Film = withImages(({ images, title, alt }) => <Section title={title} className="pf-bleed pfm-film"><Marquee seconds={images.length * 9} label={title || undefined}>{images.map((image, index) => <span key={index}><Pic src={image} alt={alt(index)} /></span>)}</Marquee></Section>);

const TurnTiles = withImages(({ images, title, alt }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn] = useTurn(ref, 1900, images.length > 1);
  const count = Math.min(6, Math.max(3, images.length));
  return <Section title={title}><div ref={ref} className="pfm-turns">{trade(count, images.length, turn).map(({ flips, faces }, index) => <div key={index} style={{ transform: `rotateY(${flips * 180}deg)` }}><Flat src={images[faces[0]]} /><Flat src={images[faces[1]]} /><span className="pf-sr">{alt(faces[flips % 2])}</span></div>)}</div></Section>;
});

const Lens = withImages(({ images, title, alt }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  usePointer(ref, (x, y, element) => { element.dataset.hand = ""; element.style.setProperty("--x", `${x + 0.5}`); element.style.setProperty("--y", `${y + 0.5}`); }, (element) => { delete element.dataset.hand; });
  const image = images[Math.min(at, images.length - 1)];
  return <Section title={title}><div ref={ref} className="pfm-lens"><Flat src={image} width={1536} /><span aria-hidden="true"><span><Flat src={image} width={1536} /></span></span><span className="pf-sr">{alt(at)}</span></div>{images.length > 1 && <div className="pfm-thumbs">{images.map((item, index) => <button key={index} type="button" aria-label={alt(index)} aria-pressed={index === at} onClick={() => setAt(index)}><Flat src={item} width={480} /></button>)}</div>}</Section>;
});

const Columns = withImages(({ images, title, alt }) => {
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  useScrollProgress(ref, moving, (progress, element) => element.style.setProperty("--p", (progress - 0.5).toFixed(3)));
  return <Section title={title}><div ref={ref} className="pfm-columns">{[0, 1, 2].map((column) => <div key={column}>{images.map((image, index) => index % 3 === column && <Pic key={index} src={image} alt={alt(index)} className="pf-r45" />)}</div>)}</div></Section>;
});

const Honeycomb = withImages(({ images, title, alt }) => <Section title={title}><div className="pfm-honey">{images.map((image, index) => <div key={index}><Pic src={image} alt={alt(index)} /></div>)}</div></Section>);

const Arches = withImages(({ images, title, alt }) => <Section title={title}><div className="pfm-arches">{images.map((image, index) => <Pic key={index} src={image} alt={alt(index)} />)}</div></Section>);

const FlipBook = withImages(({ images, title, alt }) => {
  const t = useT();
  const [open, setOpen] = useState(0);
  // Mỗi tờ có hai mặt: ảnh bên phải trước khi lật, ảnh bên trái sau khi lật
  const sheets = Array.from({ length: Math.ceil(images.length / 2) }, (_, index) => [images[index * 2], images[index * 2 + 1]]);
  const go = (step: number) => setOpen((value) => Math.min(sheets.length, Math.max(0, value + step)));
  return (
    <Section title={title}><div className="pfm-book">
      <div>{sheets.map(([front, back], index) => <div key={index} className={index < open ? "is-turned" : ""} style={{ zIndex: index < open ? index : sheets.length - index }} onClick={() => go(index < open ? -1 : 1)}><Pic src={front} alt={alt(index * 2)} />{back === undefined ? <span className="pf-pic pfm-book-end" /> : <Pic src={back} alt={alt(index * 2 + 1)} />}</div>)}</div>
      <div className="pf-steps"><button type="button" className="pf-btn pf-btn-soft" disabled={!open} onClick={() => go(-1)}>{t("Lùi")}</button><button type="button" className="pf-btn pf-btn-soft" disabled={open === sheets.length} onClick={() => go(1)}>{t("Tiếp")}</button></div>
    </div></Section>
  );
});

const Puzzle = withImages(({ images: [first, ...rest], title, alt }) => (
  <Section title={title}><Stage className="pfm-puzzle"><div>{Array.from({ length: 12 }, (_, index) => <span key={index} style={vars({ "--c": index % 4, "--r": Math.floor(index / 4), "--dx": `${((index * 53) % 90) - 45}cqi`, "--dy": `${((index * 37) % 60) - 30}cqi`, "--turn": `${((index * 71) % 120) - 60}deg`, "--i": (index * 5) % 12 })}><Flat src={first} width={1536} /></span>)}<span className="pf-sr">{alt(0)}</span></div>{rest.length > 0 && <div className="pfm-puzzle-rest">{rest.map((image, index) => <Pic key={index} src={image} alt={alt(index + 1)} className="pf-r43" />)}</div>}</Stage></Section>
));

const Viewer = withImages(({ images, title, alt }) => {
  const [at, setAt] = useState(0);
  const now = Math.min(at, images.length - 1);
  return <Section title={title}><div className="pfm-viewer"><Pic key={now} src={images[now]} alt={alt(now)} /><div>{images.map((image, index) => <button key={index} type="button" aria-label={alt(index)} aria-pressed={index === now} onClick={() => setAt(index)}><Flat src={image} width={480} /></button>)}</div></div></Section>;
});

// ── Bài phân tích dự án ───────────────────────────────────────────────
function useCase(p: Props) {
  const t = useT();
  return { title: str(p, "title"), image: str(p, "image"), parts: [[t("Vấn đề"), str(p, "problem")], [t("Cách làm"), str(p, "solution")], [t("Kết quả"), str(p, "result")]].filter(([, text]) => text) };
}

const CaseCover: BlockView = ({ p }) => {
  const { title, image, parts } = useCase(p);
  return <Section className="pf-bleed pfm-casecover"><Pic src={image} /><div><h2 className="pf-h2">{title}</h2><div>{parts.map(([name, text]) => <div key={name}><h3 className="pf-h3">{name}</h3><Paragraphs text={text} /></div>)}</div></div></Section>;
};

const CaseNotes: BlockView = ({ p }) => {
  const { title, image, parts } = useCase(p);
  return <Section title={title}><div className="pfm-notes">{isPicture(image) && <Pic src={image} className="pf-r43" />}{parts.map(([name, text]) => <div key={name}><h3>{name}</h3><Paragraphs text={text} /></div>)}</div></Section>;
};

const CasePinned: BlockView = ({ p }) => {
  const { title, image, parts } = useCase(p);
  return <Section title={title} className="pfm-casepin"><div><Pic src={image} /></div><ol>{parts.map(([name, text]) => <li key={name}><Stage><h3>{name}</h3><Paragraphs text={text} className="pf-lede" /></Stage></li>)}</ol></Section>;
};

const Dossier: BlockView = ({ p }) => {
  const { title, image, parts } = useCase(p);
  return <Section className="pfm-dossier"><div><h2>{title}</h2><div>{isPicture(image) && <span><Pic src={image} /></span>}{parts.map(([name, text]) => <div key={name}><h3>{name}</h3><Paragraphs text={text} /></div>)}</div></div></Section>;
};

const CaseTurn: BlockView = ({ p }) => {
  const { title, image, parts } = useCase(p);
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 4600, parts.length > 1);
  const at = parts.length ? turn % parts.length : 0;
  return <Section title={title}><div ref={ref} className="pfm-caseturn"><Pic src={image} /><div><div className="pfm-caseturn-tabs">{parts.map(([name], index) => <button key={name} type="button" aria-pressed={index === at} onClick={() => setTurn(index)}>{name}</button>)}</div><div>{parts.map(([name, text], index) => <div key={name} className={index === at ? "is-on" : ""} aria-hidden={index !== at}><Paragraphs text={text} /></div>)}</div></div></div></Section>;
};

// ── Video ─────────────────────────────────────────────────────────────
const withVideos = (View: (props: { videos: { url: string; name: string }[]; title: string; body: string }) => ReactNode): BlockView => function VideoLook({ p }) {
  const { mode } = useRender();
  const videos = list(p).filter((item) => mode !== "public" || embedUrl(item.url ?? "")).map((item) => ({ url: item.url ?? "", name: item.name ?? "" }));
  return videos.length ? <View videos={videos} title={str(p, "title")} body={str(p, "body")} /> : null;
};

const Theater = withVideos(({ videos: [video], title, body }) => <Section className="pf-bleed pfm-theater"><Stage again><i aria-hidden="true" /><h2 className="pf-h2">{title}</h2><Video {...video} /><p>{video.name || body}</p></Stage></Section>);

const OldTv = withVideos(({ videos: [video], title, body }) => <Section title={title}><div className="pfm-tv"><div><div><Video {...video} /></div><span aria-hidden="true"><i /><i /><b /></span></div><p aria-hidden="true"><i /><i /></p>{(video.name || body) && <p className="pf-lede">{video.name || body}</p>}</div></Section>);

const VideoStrip = withVideos(({ videos, title, body }) => <Section title={title} className="pfm-videostrip">{body && <p className="pf-lede">{body}</p>}<ul>{videos.map((video, index) => <li key={index}><Video {...video} />{video.name && <h3 className="pf-h3">{video.name}</h3>}</li>)}</ul></Section>);

// ── Ảnh trước và sau ──────────────────────────────────────────────────
const withPair = (View: (props: { before: string; after: string; title: string; names: [string, string] }) => ReactNode): BlockView => function PairLook({ p }) {
  const t = useT();
  const { mode } = useRender();
  const before = str(p, "before");
  const after = str(p, "after");
  if (mode === "public" && !(before && after)) return null;
  return <View before={before} after={after} title={str(p, "title")} names={[t("Trước"), t("Sau")]} />;
};

const Wiper = withPair(({ before, after, title, names }) => { const moving = useMotion(); return <Section title={title}><div className={`pfm-wiper ${moving ? "is-moving" : ""}`}><Flat src={after} width={1536} className="pf-r169" /><Flat src={before} width={1536} className="pf-r169" /><i aria-hidden="true" /><p><span>{names[0]}</span><span>{names[1]}</span></p></div></Section>; });

const Peek = withPair(({ before, after, title, names }) => {
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  const aim = (event: PointerEvent<HTMLDivElement>) => { const box = event.currentTarget.getBoundingClientRect(); event.currentTarget.dataset.hand = ""; event.currentTarget.style.setProperty("--tx", `${((event.clientX - box.left) / box.width) * 100}%`); event.currentTarget.style.setProperty("--ty", `${((event.clientY - box.top) / box.height) * 100}%`); };
  return <Section title={title}><div ref={ref} className={`pfm-peek ${moving ? "is-moving" : ""}`} onPointerMove={aim} onPointerDown={aim}><Flat src={before} width={1536} className="pf-r169" /><Flat src={after} width={1536} className="pf-r169" /></div><p className="pf-muted pfm-peek-names">{names[0]}, {names[1].toLowerCase()}</p></Section>;
});

const TurnOver = withPair(({ before, after, title, names }) => {
  const [turned, setTurned] = useState(false);
  return <Section title={title}><button type="button" className={`pfm-over ${turned ? "is-turned" : ""}`} aria-pressed={turned} onClick={() => setTurned(!turned)}><span><span><Flat src={before} width={1536} className="pf-r169" /><b>{names[0]}</b></span><span><Flat src={after} width={1536} className="pf-r169" /><b>{names[1]}</b></span></span></button></Section>;
});

// ── Tranh nhiều lớp ───────────────────────────────────────────────────
const LayersIn = (shape: string): BlockView => function ShapedLayers(props) { return <div className={`pfm-shape pfm-shape-${shape}`}><LayeredArt {...props} v="wide" /></div>; };

export const WORK: Record<string, Looks> = {
  projects: { mosaic: Mosaic, zoom: Zoom, stories: Stories, slats: Slats, ring: Ring, pinned: Pinned, drift: Drift, ledger: Ledger, desk: Desk, posters: Posters },
  gallery: { slow: SlowShow, salon: Salon, film: Film, turns: TurnTiles, lens: Lens, columns: Columns, honeycomb: Honeycomb, arches: Arches, book: FlipBook, puzzle: Puzzle, viewer: Viewer },
  casestudy: { cover: CaseCover, notes: CaseNotes, pinned: CasePinned, dossier: Dossier, turn: CaseTurn },
  video: { theater: Theater, tv: OldTv, strip: VideoStrip },
  beforeafter: { wiper: Wiper, peek: Peek, turn: TurnOver },
  layers: { arch: LayersIn("arch"), round: LayersIn("round") },
};
