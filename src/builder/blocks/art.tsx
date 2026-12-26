"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Item } from "../types";
import { embedUrl, isPicture, list, str } from "../utils";
import { Go, Paragraphs, Pic, Section, useMotion, useRender, useSeen, type BlockView } from "./base";
import { DragRow, Video } from "./work";
import { useT } from "@/i18n/page";

/** Ở trang công khai chỉ giữ mục có ảnh, trong trình ghép giữ hết để còn sửa */
export const useShown = (items: Item[]) => {
  const { mode } = useRender();
  return mode === "public" ? items.filter((item) => isPicture(item.image)) : items;
};

// ── Showreel ──────────────────────────────────────────────────────────
export const Showreel: BlockView = ({ p, v }) => {
  const { mode } = useRender();
  const url = str(p, "url");
  if (mode === "public" && !embedUrl(url)) return null;
  const title = str(p, "title");
  const role = str(p, "role");
  const shots = list(p).filter((item) => item.name);
  const credits = shots.length > 0 && (
    <ol className="pf-shots">{shots.map((shot, index) => <li key={index}><span className="pf-muted">{shot.time}</span><strong>{shot.name}</strong><span>{shot.work}</span></li>)}</ol>
  );
  if (v === "shots") return (
    <Section className="pf-reel-shots">
      <div className="pf-reel-side"><h2 className="pf-h2">{title}</h2>{role && <p className="pf-lede">{role}</p>}</div>
      <Video url={url} name={title} />
      {credits}
    </Section>
  );
  return (
    <div className="pf-reel">
      <div className="pf-reel-head"><h2 className="pf-h2">{title}</h2>{role && <p className="pf-lede">{role}</p>}</div>
      <Video url={url} name={title} />
      {credits}
    </div>
  );
};

// ── Nhân vật ──────────────────────────────────────────────────────────
function Turnaround({ views, name }: { views: Item[]; name: string }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const start = useRef<{ x: number; index: number } | null>(null);
  const count = views.length;
  const wrap = (value: number) => ((value % count) + count) % count;
  const move = (event: ReactPointerEvent) => {
    if (start.current) setIndex(wrap(start.current.index + Math.round((event.clientX - start.current.x) / 50)));
  };
  const end = () => { start.current = null; };
  return (
    <div className="pf-turn">
      <div className="pf-turn-stage" onPointerMove={move} onPointerUp={end} onPointerCancel={end}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); start.current = { x: event.clientX, index }; }}>
        {views.map((view, position) => <div key={position} className={position === index ? "on" : ""} aria-hidden={position !== index}><Pic src={view.image} alt={`${name}, ${view.name || t("góc {}", position + 1)}`} /></div>)}
      </div>
      <input type="range" min={0} max={Math.max(0, count - 1)} value={index} aria-label={t("Xoay nhân vật")} aria-valuetext={views[index]?.name || t("Góc {}", index + 1)} onChange={(event) => setIndex(Number(event.target.value))} />
      <p className="pf-muted">{views[index]?.name || t("Góc {} trên {}", index + 1, count)}</p>
    </div>
  );
}

export const Character: BlockView = ({ p, v }) => {
  const views = useShown(list(p));
  const title = str(p, "title");
  if (!views.length) return null;
  const words = <div className="pf-char-words"><h2 className="pf-h1">{title}</h2>{str(p, "role") && <p className="pf-role">{str(p, "role")}</p>}<Paragraphs text={str(p, "body")} /></div>;
  if (v === "lineup") return (
    <Section title={title}>
      <ul className="pf-lineup">{views.map((view, index) => <li key={index} tabIndex={0}><Pic src={view.image} alt={view.name ?? ""} /><strong>{view.name}</strong></li>)}</ul>
    </Section>
  );
  if (v === "turn") return <div className="pf-char"><Turnaround views={views} name={title} />{words}</div>;
  const [main, ...rest] = views;
  return (
    <div className="pf-char">
      <Pic src={main.image} alt={title} className="pf-char-main" />
      <div>
        {words}
        {rest.length > 0 && <ul className="pf-char-views">{rest.map((view, index) => <li key={index}><Pic src={view.image} alt={view.name ?? ""} className="pf-r11" /><span className="pf-muted">{view.name}</span></li>)}</ul>}
      </div>
    </div>
  );
};

// ── Từ phác thảo tới hoàn thiện ───────────────────────────────────────
function Scrub({ stages }: { stages: Item[] }) {
  const t = useT();
  const last = stages.length - 1;
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  const seen = useSeen(ref);
  const [at, setAt] = useState(last);
  const touched = useRef(false);
  // Lần đầu cuộn tới thì tự chạy từ phác thảo tới bản cuối, chạm vào là dừng
  useEffect(() => {
    if (!moving || !seen || last < 1) return;
    let frame = 0;
    let begin = 0;
    const run = (now: number) => {
      if (touched.current) return;
      begin ||= now;
      const part = Math.min(1, (now - begin) / (last * 1100));
      setAt(part * last);
      if (part < 1) frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [moving, seen, last]);
  const current = stages[Math.round(at)];
  return (
    <div ref={ref} className="pf-scrub">
      <div className="pf-scrub-stage">{stages.map((stage, index) => <div key={index} style={{ opacity: index === 0 ? 1 : Math.min(1, Math.max(0, at - index + 1)) }} aria-hidden={stage !== current}><Pic src={stage.image} alt={stage.name ?? ""} /></div>)}</div>
      <input type="range" min={0} max={last} step={0.01} value={at} aria-label={t("Kéo để xem từng bước")} aria-valuetext={current?.name} onChange={(event) => { touched.current = true; setAt(Number(event.target.value)); }} />
      <ol>{stages.map((stage, index) => <li key={index} className={stage === current ? "on" : ""}><button type="button" onClick={() => { touched.current = true; setAt(index); }}>{stage.name || t("Bước {}", index + 1)}</button></li>)}</ol>
    </div>
  );
}

export const Process: BlockView = ({ p, v }) => {
  const t = useT();
  const stages = useShown(list(p));
  const title = str(p, "title");
  if (!stages.length) return null;
  if (v === "scrub") return <Section title={title}><Scrub stages={stages} /></Section>;
  if (v === "film") return <Section title={title} className="pf-bleed"><DragRow label={title || t("Các bước")} className="pf-film">{stages.map((stage, index) => <figure key={index}><Pic src={stage.image} alt={stage.name ?? ""} /><figcaption><strong>{stage.name}</strong>{stage.body && <span>{stage.body}</span>}</figcaption></figure>)}</DragRow></Section>;
  const final = stages[stages.length - 1];
  const before = stages.slice(0, -1);
  return (
    <Section title={title}>
      <figure className="pf-final"><Pic src={final.image} alt={final.name ?? ""} className="pf-r169" /><figcaption><strong>{final.name}</strong>{final.body && <span>{final.body}</span>}</figcaption></figure>
      {before.length > 0 && <ol className="pf-before-steps">{before.map((stage, index) => <li key={index}><Pic src={stage.image} alt="" className="pf-r43" /><strong>{stage.name}</strong>{stage.body && <span>{stage.body}</span>}</li>)}</ol>}
    </Section>
  );
};

// ── Tủ game ───────────────────────────────────────────────────────────
export const Games: BlockView = ({ p, v }) => {
  const games = list(p).filter((item) => item.name);
  const title = str(p, "title");
  if (!games.length) return null;
  const about = (game: Item) => [game.platform, game.year].filter(Boolean).join(", ");
  if (v === "feature") {
    const [first, ...rest] = games;
    return (
      <div className="pf-games-feature">
        <article className="pf-keyart"><Pic src={first.image} alt="" /><div>{title && <p className="pf-lede">{title}</p>}<h2 className="pf-h1"><Go href={first.url}>{first.name}</Go></h2><p className="pf-role">{first.role}</p><p>{about(first)}</p></div></article>
        {rest.length > 0 && <Section><ul className="pf-grid">{rest.map((game, index) => <li key={index} className="pf-pcard"><Pic src={game.image} alt="" className="pf-r169" /><div><h3 className="pf-h3"><Go href={game.url}>{game.name}</Go></h3><p>{game.role}</p><p className="pf-muted">{about(game)}</p></div></li>)}</ul></Section>}
      </div>
    );
  }
  if (v === "credits") return (
    <Section title={title}><ul className="pf-credits">{games.map((game, index) => <li key={index}><Go href={game.url} className="pf-credit-name">{game.name}</Go><span>{game.role}</span><span className="pf-muted">{about(game)}</span></li>)}</ul></Section>
  );
  return (
    <Section title={title}>
      <ul className="pf-shelf">{games.map((game, index) => <li key={index}><Go href={game.url} label={game.name}><Pic src={game.image} alt="" className="pf-boxart" /></Go><strong>{game.name}</strong><span>{game.role}</span><span className="pf-muted">{about(game)}</span></li>)}</ul>
    </Section>
  );
};

// ── Storyboard ────────────────────────────────────────────────────────
function Animatic({ panels }: { panels: Item[] }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const moving = useMotion();
  const seen = useSeen(ref, false);
  const running = moving && seen && playing && panels.length > 1;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setIndex((value) => (value + 1) % panels.length), 1100);
    return () => clearInterval(timer);
  }, [running, panels.length]);
  const current = index % panels.length;
  return (
    <div ref={ref} className="pf-animatic">
      <div className="pf-animatic-stage">{panels.map((panel, position) => <div key={position} className={position === current ? "on" : ""} aria-hidden={position !== current}><Pic src={panel.image} alt={panel.body ?? ""} /></div>)}</div>
      <p>{panels[current].body}</p>
      <div className="pf-animatic-bar">
        {moving && <button type="button" className="pf-btn pf-btn-soft" onClick={() => setPlaying(!playing)}>{playing ? t("Dừng") : t("Chạy")}</button>}
        <ul>{panels.map((panel, position) => <li key={position}><button type="button" aria-label={`Khung ${position + 1}`} aria-pressed={position === current} onClick={() => { setPlaying(false); setIndex(position); }}><Pic src={panel.image} /></button></li>)}</ul>
      </div>
    </div>
  );
}

export const Storyboard: BlockView = ({ p, v }) => {
  const panels = useShown(list(p));
  const title = str(p, "title");
  if (!panels.length) return null;
  if (v === "play") return <Section title={title}><Animatic panels={panels} /></Section>;
  return <Section title={title}><ol className="pf-panels">{panels.map((panel, index) => <li key={index}><Pic src={panel.image} alt="" className="pf-r169" /><p>{panel.body}</p></li>)}</ol></Section>;
};
