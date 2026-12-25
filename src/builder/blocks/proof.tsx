"use client";

import { useEffect, useRef, useState } from "react";
import type { Item } from "../types";
import { isImageSrc, list, monthYear, str } from "../utils";
import { Empty, Go, Marquee, Pic, Section, useMotion, useSeen, useRender, type BlockView } from "./base";
import { DragRow } from "./work";
import { useT } from "@/i18n/page";

const Voice = ({ item, className = "" }: { item: Item; className?: string }) => (
  <figure className={`pf-voice ${className}`}><blockquote>{item.quote}</blockquote><figcaption><strong>{item.name}</strong>{item.role && <span>{item.role}</span>}</figcaption></figure>
);

function AutoVoices({ items }: { items: Item[] }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref, false);
  const moving = useMotion() && seen;
  useEffect(() => {
    if (!moving || paused || items.length < 2) return;
    const timer = setInterval(() => setIndex((value) => (value + 1) % items.length), 5500);
    return () => clearInterval(timer);
  }, [moving, paused, items.length]);
  const current = index % items.length;
  return (
    <div ref={ref} className="pf-auto" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="pf-auto-stage">{items.map((item, position) => <div key={position} className={position === current ? "on" : ""} aria-hidden={position !== current}><Voice item={item} className="pf-voice-big" /></div>)}</div>
      <div className="pf-tabs">{items.map((item, position) => <button key={position} type="button" aria-pressed={position === current} onClick={() => setIndex(position)}>{item.name || t("Lời {}", position + 1)}</button>)}</div>
    </div>
  );
}

export const Testimonials: BlockView = ({ p, v }) => {
  const items = list(p);
  const title = str(p, "title");
  if (!items.length) return null;
  if (v === "auto") return <Section title={title}><AutoVoices items={items} /></Section>;
  if (v === "rows") {
    const half = Math.ceil(items.length / 2);
    const second = items.slice(half);
    const row = (row: Item[]) => row.map((item, index) => <Voice key={index} item={item} className="pf-card" />);
    return <Section title={title} className="pf-bleed pf-voice-rows"><Marquee seconds={half * 14} label={title}>{row(items.slice(0, half))}</Marquee>{second.length > 0 && <Marquee reverse seconds={second.length * 14}>{row(second)}</Marquee>}</Section>;
  }
  if (v === "single") return <Section title={title} narrow><Voice item={items[0]} className="pf-voice-big" /></Section>;
  if (v === "bubbles") return <Section title={title} narrow><div className="pf-bubbles">{items.map((item, index) => <Voice key={index} item={item} />)}</div></Section>;
  if (v === "split") return <Section className="pf-two pf-side-title">{title && <h2 className="pf-h2">{title}</h2>}<div>{items.map((item, index) => <Voice key={index} item={item} />)}</div></Section>;
  return <Section title={title}><div className={v === "wall" ? "pf-masonry" : "pf-grid"}>{items.map((item, index) => <Voice key={index} item={item} className={v === "wall" && index % 3 === 0 ? "pf-panel" : "pf-card"} />)}</div></Section>;
};

export const Certificates: BlockView = ({ p, v }) => {
  const t = useT();
  const { data: { certificates } } = useRender();
  const title = str(p, "title");
  if (!certificates.length) return <Empty title={title} what={t("chứng chỉ")} />;
  const words = (item: (typeof certificates)[number]) => <div><h3 className="pf-h3"><Go href={item.credential_url}>{item.name}</Go></h3><p className="pf-muted">{[item.organization, monthYear(item.issue_date)].filter(Boolean).join(", ")}</p></div>;
  if (v === "list") return <Section title={title} narrow><ul className="pf-lines">{certificates.map((item) => <li key={item.id}><span><Go href={item.credential_url}><strong>{item.name}</strong></Go>{item.organization && <small>{item.organization}</small>}</span><span className="pf-muted">{monthYear(item.issue_date)}</span></li>)}</ul></Section>;
  const paper = (item: (typeof certificates)[number]) => isImageSrc(item.image_url) ? <Pic src={item.image_url} alt={item.name} className="pf-r43" /> : <span className="pf-paper pf-r43" aria-hidden="true"><b>{item.name}</b><span>{item.organization}</span></span>;
  if (v === "framed") return <Section title={title}><ul className="pf-frames pf-frames-wide">{certificates.map((item) => <li key={item.id}><div>{paper(item)}</div>{words(item)}</li>)}</ul></Section>;
  if (v === "shelf") return <Section title={title} className="pf-bleed"><DragRow label={title || t("Chứng chỉ")}>{certificates.map((item) => <article key={item.id} className="pf-drag-card">{paper(item)}{words(item)}</article>)}</DragRow></Section>;
  return <Section title={title}><ul className="pf-grid">{certificates.map((item) => <li key={item.id} className="pf-card">{isImageSrc(item.image_url) && <Pic src={item.image_url} alt={item.name} className="pf-r43" />}{words(item)}</li>)}</ul></Section>;
};

export const Awards: BlockView = ({ p, v }) => {
  const items = list(p);
  const title = str(p, "title");
  if (v === "medals") return <Section title={title}><ul className="pf-medals">{items.map((item, index) => <li key={index}><span className="pf-medal" aria-hidden="true">{(item.year ?? "").slice(-2)}</span><h3 className="pf-h3">{item.name}</h3><p className="pf-muted">{[item.by, item.year].filter(Boolean).join(", ")}</p></li>)}</ul></Section>;
  if (v === "years") {
    const years = [...new Set(items.map((item) => item.year || ""))].sort().reverse();
    return <Section title={title}><ul className="pf-years">{years.map((name) => <li key={name}><strong>{name}</strong><ul>{items.filter((item) => (item.year || "") === name).map((item, index) => <li key={index}><h3 className="pf-h3">{item.name}</h3><p className="pf-muted">{item.by}</p></li>)}</ul></li>)}</ul></Section>;
  }
  return <Section title={title} narrow><ul className="pf-lines">{items.map((item, index) => <li key={index}><span><strong>{item.name}</strong>{item.by && <small>{item.by}</small>}</span><span className="pf-muted">{item.year}</span></li>)}</ul></Section>;
};

export const Logos: BlockView = ({ p, v }) => {
  const title = str(p, "title");
  const items = list(p).filter((item) => item.name || isImageSrc(item.image));
  if (!items.length) return null;
  const logos = items.map((item, index) => <Go key={index} href={item.url} className="pf-logo" label={item.name}>{isImageSrc(item.image) ? <Pic src={item.image} alt={item.name ?? ""} /> : <b>{item.name}</b>}</Go>);
  if (v === "marquee") return <Section title={title} className="pf-bleed"><Marquee seconds={Math.max(16, items.length * 5)} label={title}>{logos}</Marquee></Section>;
  return <Section title={title}><div className={`pf-logos pf-logos-${v}`}>{logos}</div></Section>;
};
