"use client";

import { useRef, type ReactNode } from "react";
import type { Item, PortfolioData } from "../../types";
import { isPicture, list, monthYear, str } from "../../utils";
import { Empty, Go, Marquee, Pic, Section, useMotion, useRender, type BlockView } from "../base";
import { useT } from "@/i18n/page";
import { Stage, trade, useTurn, vars, type Looks } from "./kit";

// ── Lời nhận xét ──────────────────────────────────────────────────────
const withItems = (View: (props: { items: Item[]; title: string }) => ReactNode): BlockView => function ItemsLook({ p }) {
  const items = list(p);
  return items.length ? <View items={items} title={str(p, "title")} /> : null;
};
const By = ({ item }: { item: Item }) => <figcaption><strong>{item.name}</strong>{item.role && <span>{item.role}</span>}</figcaption>;

const PinnedNotes = withItems(({ items, title }) => <Section title={title}><Stage className="pfm-pinnotes">{items.map((item, index) => <figure key={index} style={vars({ "--i": index, "--turn": `${[-3, 2, -1.5, 3.5][index % 4]}deg` })}><blockquote>{item.quote}</blockquote><By item={item} /></figure>)}</Stage></Section>);

const Texting = withItems(({ items, title }) => <Section title={title} narrow><Stage className="pfm-texting">{items.map((item, index) => <figure key={index} style={vars({ "--i": index })}><i aria-hidden="true"><b /><b /><b /></i><blockquote>{item.quote}</blockquote><By item={item} /></figure>)}</Stage></Section>);

const Giant = withItems(({ items, title }) => <Section title={title} className="pf-bleed pfm-giant"><Marquee seconds={Math.max(30, items.reduce((sum, item) => sum + (item.quote ?? "").length, 0) / 4)} label={title || undefined}>{items.map((item, index) => <figure key={index}><blockquote>{item.quote}</blockquote><By item={item} /></figure>)}</Marquee></Section>);

const Shuffle = withItems(({ items, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 4200, items.length > 1);
  const t = useT();
  return <Section title={title} narrow><div ref={ref} className="pfm-shuffle"><div>{items.slice(0, 8).map((item, index, all) => { const depth = (((index - turn) % all.length) + all.length) % all.length; return <figure key={index} aria-hidden={depth !== 0} className={depth === all.length - 1 && all.length > 1 ? "is-leaving" : ""} style={vars({ "--d": Math.min(depth, 3), zIndex: all.length - depth })}><blockquote>{item.quote}</blockquote><By item={item} /></figure>; })}</div>{items.length > 1 && <button type="button" className="pf-btn pf-btn-soft" onClick={() => setTurn(turn + 1)}>{t("Tiếp")}</button>}</div></Section>;
});

const Press = withItems(({ items: [first, ...rest], title }) => <Section className="pfm-press"><div>{title && <h2 className="pf-h2">{title}</h2>}<div><figure className="pfm-press-lead"><blockquote>{first.quote}</blockquote><By item={first} /></figure>{rest.map((item, index) => <figure key={index}><blockquote>{item.quote}</blockquote><By item={item} /></figure>)}</div></div></Section>);

const Drum = withItems(({ items, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 3800, items.length > 1);
  return <Section className="pf-two pfm-drum-sec">{title && <h2 className="pf-h2">{title}</h2>}<div ref={ref} className="pfm-drum">{items.map((item, index) => { const half = Math.floor(items.length / 2); const far = ((((index - turn + half) % items.length) + items.length) % items.length) - half; return <figure key={index} aria-hidden={far !== 0} onClick={() => setTurn(index)} style={vars({ "--far": far, "--abs": Math.min(3, Math.abs(far)) })}><blockquote>{item.quote}</blockquote><By item={item} /></figure>; })}</div></Section>;
});

// ── Chứng chỉ ─────────────────────────────────────────────────────────
type Certificate = PortfolioData["certificates"][number];
const withPapers = (View: (props: { papers: Certificate[]; title: string }) => ReactNode): BlockView => function PaperLook({ p }) {
  const t = useT();
  const { data: { certificates } } = useRender();
  const title = str(p, "title");
  return certificates.length ? <View papers={certificates} title={title} /> : <Empty title={title} what={t("chứng chỉ")} />;
};
const PaperText = ({ paper }: { paper: Certificate }) => <><h3><Go href={paper.credential_url}>{paper.name}</Go></h3><p>{paper.organization}</p><p>{monthYear(paper.issue_date)}</p></>;

const PostStamps = withPapers(({ papers, title }) => <Section title={title}><ul className="pfm-poststamps">{papers.map((paper) => <li key={paper.id}><div>{isPicture(paper.image_url) && <Pic src={paper.image_url} />}<PaperText paper={paper} /></div></li>)}</ul></Section>);

const Seals = withPapers(({ papers, title }) => { const moving = useMotion(); return <Section title={title}><ul className={`pfm-seals ${moving ? "is-moving" : ""}`}>{papers.map((paper, index) => <li key={paper.id} style={vars({ "--i": index })}><span aria-hidden="true"><i /><b>{(paper.issue_date ?? "").slice(0, 4)}</b></span><PaperText paper={paper} /></li>)}</ul></Section>; });

const HandOf = withPapers(({ papers, title }) => <Section title={title}><Stage as="ul" className="pfm-papers">{papers.slice(0, 6).map((paper, index, all) => <li key={paper.id} style={vars({ "--i": index, "--k": index - (all.length - 1) / 2 })}>{isPicture(paper.image_url) && <Pic src={paper.image_url} className="pf-r43" />}<PaperText paper={paper} /></li>)}</Stage></Section>);

const Clipboard = withPapers(({ papers, title }) => <Section className="pfm-clipboard"><div><i aria-hidden="true" /><div>{title && <h2>{title}</h2>}<ul>{papers.map((paper) => <li key={paper.id}><i aria-hidden="true" /><div><PaperText paper={paper} /></div></li>)}</ul></div></div></Section>);

const PaperRun = withPapers(({ papers, title }) => <Section title={title} className="pf-bleed pfm-paperrun"><Marquee seconds={Math.max(20, papers.length * 8)} label={title || undefined}>{papers.map((paper) => <article key={paper.id}><PaperText paper={paper} /></article>)}</Marquee></Section>);

// ── Giải thưởng ───────────────────────────────────────────────────────
const Podium = withItems(({ items, title }) => {
  const top = items.slice(0, 3);
  // Giải đầu đứng giữa, giải nhì bên trái, giải ba bên phải
  return <Section title={title}><Stage className="pfm-podium"><ol>{top.map((item, index) => <li key={index} style={vars({ "--i": top.length - 1 - index })}><div><h3>{item.name}</h3><p>{item.by}</p></div><span>{item.year}</span></li>)}</ol></Stage>{items.length > 3 && <ul className="pf-lines">{items.slice(3).map((item, index) => <li key={index}><span><strong>{item.name}</strong><small>{item.by}</small></span><span>{item.year}</span></li>)}</ul>}</Section>;
});

const Ribbons = withItems(({ items, title }) => <Section title={title}><Stage as="ul" className="pfm-ribbons">{items.map((item, index) => <li key={index} style={vars({ "--i": index })}><span aria-hidden="true"><b>{item.year}</b></span><h3>{item.name}</h3><p>{item.by}</p></li>)}</Stage></Section>);

const Credits = withItems(({ items, title }) => {
  const moving = useMotion();
  const set = <dl>{title && <dt>{title}</dt>}{items.map((item, index) => <dd key={index}><p>{[item.by, item.year].filter(Boolean).join(", ")}</p><p>{item.name}</p></dd>)}</dl>;
  return <Section className="pf-bleed pfm-credits"><div className={moving ? "is-moving" : ""} style={vars({ "--time": `${10 + items.length * 3}s` })}><div>{set}{moving && <div aria-hidden="true">{set}</div>}</div></div></Section>;
});

const Spots = withItems(({ items, title }) => {
  const ref = useRef<HTMLUListElement>(null);
  const [turn, setTurn] = useTurn(ref, 2600, items.length > 1);
  return <Section title={title} className="pf-bleed pfm-spots"><ul ref={ref}>{items.map((item, index) => <li key={index} className={index === turn % items.length ? "is-lit" : ""} onPointerEnter={() => setTurn(index)}><i aria-hidden="true" /><p>{item.year}</p><h3>{item.name}</h3><p>{item.by}</p></li>)}</ul></Section>;
});

const BigAwards = withItems(({ items, title }) => <Section title={title}><ul className="pfm-bigawards">{items.map((item, index) => <li key={index}><h3>{item.name}</h3><p>{[item.by, item.year].filter(Boolean).join(", ")}</p></li>)}</ul></Section>);

const Plaques = withItems(({ items, title }) => <Section title={title}><Stage as="ul" again className="pfm-plaques">{items.map((item, index) => <li key={index} style={vars({ "--i": index })}><h3>{item.name}</h3><p>{item.by}</p><p>{item.year}</p></li>)}</Stage></Section>);

// ── Logo đối tác ──────────────────────────────────────────────────────
const withLogos = (View: (props: { logos: ReactNode[]; items: Item[]; title: string }) => ReactNode): BlockView => function LogoLook({ p }) {
  const items = list(p).filter((item) => item.name || isPicture(item.image));
  if (!items.length) return null;
  return <View items={items} title={str(p, "title")} logos={items.map((item, index) => <Go key={index} href={item.url} className="pf-logo" label={item.name}>{isPicture(item.image) ? <Pic src={item.image} alt={item.name ?? ""} /> : <b>{item.name}</b>}</Go>)} />;
};

const Slots = withLogos(({ logos, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const shown = Math.min(4, logos.length);
  const [turn] = useTurn(ref, 2300, logos.length > 1);
  return <Section title={title}><div ref={ref} className="pfm-slots">{trade(shown, logos.length, turn).map(({ flips, faces }, slot) => <div key={slot}><div key={flips} className={flips ? "is-in" : ""}>{logos[faces[flips % 2]]}</div></div>)}</div></Section>;
});

const LogoOrbit = withLogos(({ logos, title }) => { const moving = useMotion(); return <Section className="pfm-logoorbit"><div className={moving ? "is-moving" : ""}><h2 className="pf-h2">{title}</h2><ul>{logos.slice(0, 10).map((logo, index, all) => <li key={index} style={vars({ "--a": `${(360 / all.length) * index}deg` })}><div>{logo}</div></li>)}</ul></div></Section>; });

const Stickers = withLogos(({ logos, title }) => <Section title={title}><ul className="pfm-stickers">{logos.map((logo, index) => <li key={index} style={vars({ "--turn": `${[-5, 3, -2, 6, -7, 2][index % 6]}deg` })}>{logo}</li>)}</ul></Section>);

const LogoSentence = withLogos(({ items, title }) => <Section><p className="pfm-logosentence">{title}{" "}{items.map((item, index) => <span key={index}><Go href={item.url}><b>{item.name}</b></Go>{index < items.length - 1 ? ", " : "."}</span>)}</p></Section>);

const LogoWave = withLogos(({ logos, title }) => <Section title={title}><Stage as="ul" className="pfm-logowave">{logos.map((logo, index) => <li key={index} style={vars({ "--i": index })}>{logo}</li>)}</Stage></Section>);

export const PROOF: Record<string, Looks> = {
  testimonials: { notes: PinnedNotes, texting: Texting, giant: Giant, shuffle: Shuffle, press: Press, drum: Drum },
  certificates: { stamps: PostStamps, seals: Seals, fan: HandOf, clipboard: Clipboard, run: PaperRun },
  awards: { podium: Podium, ribbons: Ribbons, credits: Credits, spots: Spots, big: BigAwards, plaques: Plaques },
  logos: { slots: Slots, orbit: LogoOrbit, stickers: Stickers, sentence: LogoSentence, wave: LogoWave },
};
