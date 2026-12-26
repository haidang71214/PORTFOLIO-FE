"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import type { Item } from "../../types";
import { list, safeHref, str, strings } from "../../utils";
import { Action, Go, Marquee, Paragraphs, Section, useMotion, useRender, type BlockView } from "../base";
import { Brand, NoLinks, cells, useContact, useLinks } from "../words";
import { useT } from "@/i18n/page";
import { Stage, useTurn, vars, type Looks } from "./kit";

// ── Văn bản ───────────────────────────────────────────────────────────
const withText = (View: (props: { title: string; body: string; lines: string[] }) => ReactNode): BlockView => function TextLook({ p }) {
  const body = str(p, "body");
  return <View title={str(p, "title")} body={body} lines={body.split(/\n+/).filter(Boolean)} />;
};
const Letter = withText(({ title, body }) => { const { data: { owner } } = useRender(); return <Section narrow className="pfm-handletter"><div>{title && <h2>{title}</h2>}<Paragraphs text={body} /><p>{owner.username}</p></div></Section>; });
const DropCap = withText(({ title, body }) => <Section title={title} narrow><Paragraphs text={body} className="pfm-dropcap" /></Section>);
const Newsprint = withText(({ title, body }) => <Section className="pfm-newsprint">{title && <h2>{title}</h2>}<Paragraphs text={body} /></Section>);
const Chalk = withText(({ title, body }) => <Section className="pfm-chalk"><div>{title && <h2>{title}</h2>}<Paragraphs text={body} /></div></Section>);
const Typed = withText(({ title, body }) => { const words = body.split(/\s+/).filter(Boolean); const step = Math.min(90, 6000 / Math.max(1, words.length)); return <Section narrow className="pfm-typed"><Stage>{title && <h2>{title}</h2>}<p>{words.map((word, index) => <span key={index} style={vars({ "--at": `${Math.round(index * step)}ms` })}>{word} </span>)}<i aria-hidden="true" /></p></Stage></Section>; });
const Rising = withText(({ title, lines }) => <Section className="pfm-rising">{title && <h2 className="pf-h2">{title}</h2>}{lines.map((line, index) => <Stage key={index}><p>{line}</p></Stage>)}</Section>);
const Crawl = withText(({ title, body }) => {
  const moving = useMotion();
  const words = <>{title && <h2>{title}</h2>}<Paragraphs text={body} /></>;
  return <Section className="pf-bleed pfm-crawl"><div className={moving ? "is-moving" : ""} style={vars({ "--time": `${Math.max(18, 12 + body.length / 14)}s` })}>{moving && <div className="pf-sr">{words}</div>}<div aria-hidden={moving}>{words}</div></div></Section>;
});

// ── Trích dẫn ─────────────────────────────────────────────────────────
const withQuote = (View: (props: { quote: string; name: string }) => ReactNode): BlockView => function QuoteLook({ p }) { const quote = str(p, "quote"); return quote ? <View quote={quote} name={str(p, "name")} /> : null; };
const Whose = ({ name }: { name: string }) => name ? <figcaption>{name}</figcaption> : null;
const FullQuote = withQuote(({ quote, name }) => <Section className="pf-bleed pfm-fullquote"><figure><blockquote>{quote}</blockquote><Whose name={name} /></figure></Section>);
const Speech = withQuote(({ quote, name }) => { const { data: { owner } } = useRender(); return <Section narrow><figure className="pfm-speech"><blockquote>{quote}</blockquote><figcaption>{name || owner.username}</figcaption></figure></Section>; });
const Postcard = withQuote(({ quote, name }) => <Section><figure className="pfm-quotecard"><blockquote>{quote}</blockquote><div aria-hidden="true"><i /></div><Whose name={name} /></figure></Section>);
const WaveQuote = withQuote(({ quote, name }) => { let count = 0; return <Section><Stage as="figure" className="pfm-wavequote"><blockquote><span className="pf-sr">{quote}</span><span aria-hidden="true">{quote.split(/\s+/).map((word, index) => <b key={index}>{[...word].map((char, place) => <i key={place} style={vars({ "--i": count++ })}>{char}</i>)}</b>)}</span></blockquote><Whose name={name} /></Stage></Section>; });
const CircleText = ({ text, className = "" }: { text: string; className?: string }) => {
  const id = `v${useId().replace(/[^\w]/g, "")}`;
  // Lặp câu cho kín vòng, rồi kéo giãn vừa đúng chu vi
  const once = `${text}  ✦  `;
  const full = once.repeat(Math.max(1, Math.round(66 / once.length)));
  return <svg viewBox="0 0 400 400" className={className} aria-hidden="true"><defs><path id={id} d="M200 200m-164 0a164 164 0 1 1 328 0a164 164 0 1 1 -328 0" /></defs><text fontSize={Math.min(30, 1740 / full.length)}><textPath href={`#${id}`} textLength={1024}>{full}</textPath></text></svg>;
};
const OrbitQuote = withQuote(({ quote, name }) => { const moving = useMotion(); return <Section><figure className={`pfm-orbitquote ${moving ? "is-moving" : ""}`}><CircleText text={name || quote.split(/\s+/).slice(0, 6).join(" ")} /><blockquote>{quote}</blockquote>{name && <figcaption className="pf-sr">{name}</figcaption>}</figure></Section>; });
const FillQuote = withQuote(({ quote, name }) => <Section><Stage as="figure" className="pfm-fillquote"><blockquote>{quote.split(/\s+/).map((word, index) => <span key={index} style={vars({ "--i": index })}>{word} </span>)}</blockquote><Whose name={name} /></Stage></Section>);
const Neon = withQuote(({ quote, name }) => <Section className="pf-bleed pfm-neon"><Stage as="figure" again><blockquote>{quote}</blockquote><Whose name={name} /></Stage></Section>);
const RunQuote = withQuote(({ quote, name }) => <Section className="pf-bleed pfm-runquote"><Marquee seconds={Math.max(18, quote.length / 3)} label={quote}>{[0, 1].map((copy) => <span key={copy} aria-hidden={copy > 0}>{quote}</span>)}</Marquee>{name && <p>{name}</p>}</Section>);

// ── Hỏi đáp ───────────────────────────────────────────────────────────
const withFaq = (View: (props: { items: Item[]; title: string }) => ReactNode): BlockView => function FaqLook({ p }) { const items = list(p).filter((item) => item.q); return items.length ? <View items={items} title={str(p, "title")} /> : null; };
const ChatFaq = withFaq(({ items, title }) => <Section title={title} narrow><Stage as="dl" className="pfm-chatfaq">{items.map((item, index) => <div key={index} style={vars({ "--i": index })}><dt>{item.q}</dt><dd>{item.a}</dd></div>)}</Stage></Section>);
function FlipCard({ item }: { item: Item }) {
  const [turned, setTurned] = useState(false);
  return <li><button type="button" className={turned ? "is-turned" : ""} aria-expanded={turned} onClick={() => setTurned(!turned)}><span><span aria-hidden={turned}>{item.q}</span><span aria-hidden={!turned}>{item.a}</span></span></button></li>;
}
const FlipFaq = withFaq(({ items, title }) => <Section title={title}><ul className="pfm-flipfaq">{items.map((item, index) => <FlipCard key={index} item={item} />)}</ul></Section>);
const PickFaq = withFaq(({ items, title }) => { const [at, setAt] = useState(0); return <Section title={title}><div className="pfm-pickfaq"><ul>{items.map((item, index) => <li key={index}><button type="button" aria-pressed={index === at} onClick={() => setAt(index)}>{item.q}</button></li>)}</ul><div>{items.map((item, index) => <div key={index} className={index === at ? "is-on" : ""} aria-hidden={index !== at}><Paragraphs text={item.a ?? ""} /></div>)}</div></div></Section>; });
const BigFaq = withFaq(({ items, title }) => <Section title={title}><dl className="pfm-bigfaq">{items.map((item, index) => <div key={index}><dt>{item.q}</dt><dd>{item.a}</dd></div>)}</dl></Section>);
const NoteFaq = withFaq(({ items, title }) => <Section title={title}><dl className="pfm-notefaq">{items.map((item, index) => <div key={index}><dt>{item.q}</dt><dd>{item.a}</dd></div>)}</dl></Section>);
const AutoFaq = withFaq(({ items, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 4800, items.length > 1);
  const moving = useMotion();
  const at = turn % items.length;
  return <Section title={title} narrow><div ref={ref} className={`pfm-autofaq ${moving ? "is-moving" : ""}`}>{items.map((item, index) => <div key={index} className={index === at ? "is-on" : ""}><h3><button type="button" aria-expanded={index === at} onClick={() => setTurn(index)}>{item.q}</button></h3><div inert={index !== at}><div><Paragraphs text={item.a ?? ""} /></div></div><i aria-hidden="true" /></div>)}</div></Section>;
});

// ── Bảng ──────────────────────────────────────────────────────────────
const withTable = (View: (props: { head: string[]; rows: string[][]; title: string }) => ReactNode): BlockView => function TableLook({ p }) { const rows = strings(p, "rows").filter(Boolean).map(cells); const head = str(p, "head"); return rows.length ? <View head={head ? cells(head) : []} rows={rows} title={str(p, "title")} /> : null; };
const CardTable = withTable(({ head, rows, title }) => <Section title={title}><ul className="pfm-cardtable">{rows.map(([name, ...rest], index) => <li key={index}><h3>{name}</h3><dl>{rest.map((cell, place) => <div key={place}><dt>{head[place + 1]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></Section>);
const Receipt = withTable(({ head, rows, title }) => { const { data: { owner } } = useRender(); return <Section className="pfm-bill"><div><h2>{title || owner.username}</h2>{rows.map(([name, ...rest], index) => <dl key={index}><dt>{name}</dt>{rest.map((cell, place) => <dd key={place}><span>{head[place + 1]}</span><b>{cell}</b></dd>)}</dl>)}<i aria-hidden="true" /></div></Section>; });
const MenuCard = withTable(({ rows, title }) => <Section className="pfm-menucard"><div>{title && <h2>{title}</h2>}<ul>{rows.map((row, index) => <li key={index}><p><strong>{row[0]}</strong><i aria-hidden="true" /><b>{row.length > 1 ? row[row.length - 1] : ""}</b></p>{row.length > 2 && <p>{row.slice(1, -1).join(", ")}</p>}</li>)}</ul></div></Section>);
const Grid = ({ head, rows, row }: { head: string[]; rows: string[][]; row: (index: number) => object }) => <div className="pf-scroll"><table>{head.length > 0 && <thead><tr>{head.map((cell, index) => <th key={index}>{cell}</th>)}</tr></thead>}<tbody>{rows.map((cellsOf, index) => <tr key={index} {...row(index)}>{cellsOf.map((cell, place) => <td key={place}>{cell}</td>)}</tr>)}</tbody></table></div>;
const Departures = withTable(({ head, rows, title }) => <Section><Stage className="pfm-departures">{title && <h2>{title}</h2>}<Grid head={head} rows={rows} row={(index) => ({ style: vars({ "--i": index }) })} /></Stage></Section>);
const LitTable = withTable(({ head, rows, title }) => { const ref = useRef<HTMLDivElement>(null); const [turn, setTurn] = useTurn(ref, 2000, rows.length > 1); return <Section title={title}><div ref={ref} className="pfm-littable"><Grid head={head} rows={rows} row={(index) => ({ className: index === turn % rows.length ? "is-lit" : "", onPointerEnter: () => setTurn(index) })} /></div></Section>; });

// ── Liên hệ ───────────────────────────────────────────────────────────
type Reach = ReturnType<typeof useContact>;
const withContact = (View: (props: Reach) => ReactNode): BlockView => function ContactLook({ p }) { return <View {...useContact(p)} />; };
const Rows = ({ rows }: { rows: string[][] }) => <dl>{rows.map(([label, value, href]) => <div key={label}><dt>{label}</dt><dd><Go href={href}>{value}</Go></dd></div>)}</dl>;
const Envelope = withContact(({ title, body, rows }) => <Section className="pfm-mailer"><Stage><div><h2>{title}</h2>{body && <p>{body}</p>}<Rows rows={rows} /></div><i aria-hidden="true" /><b aria-hidden="true" /></Stage></Section>);
const MailCard = withContact(({ owner, title, body, rows }) => <Section><div className="pfm-mailcard"><div><h2>{title}</h2><p>{body}</p></div><div><span aria-hidden="true">{owner.username.slice(0, 1)}</span><Rows rows={rows} /></div></div></Section>);
const BigMail = withContact(({ title, body, email, phone, place }) => <Section className="pfm-bigmail">{title && <h2>{title}</h2>}<p style={vars({ "--n": Math.max(12, email.length) })}><Go href={`mailto:${email}`}>{email}</Go></p><div><p>{body}</p><p>{[phone, place].filter(Boolean).join(", ")}</p></div></Section>);
const Ringing = withContact(({ title, body, phone, email, place }) => { const moving = useMotion(); return <Section className="pfm-ringing"><div className={moving ? "is-moving" : ""}><span aria-hidden="true"><i /><i /><i /><b><svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" /></svg></b></span><h2 className="pf-h2">{title}</h2>{body && <p>{body}</p>}<p><Go href={phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : `mailto:${email}`}>{phone || email}</Go></p><p className="pf-muted">{[phone && email, place].filter(Boolean).join(", ")}</p></div></Section>; });
const Compose = withContact(({ owner, title, body, email, phone, place }) => { const t = useT(); return <Section className="pfm-compose"><div><p><span>{t("Gửi tới")}</span><Go href={`mailto:${email}`}>{email}</Go></p><h2>{title}</h2><Paragraphs text={body} /><p>{[owner.username, phone, place].filter(Boolean).join(", ")}</p><Action href={`mailto:${email}`}>{t("Viết thư")}</Action></div></Section>; });
const RunMail = withContact(({ title, body, email, phone, place }) => <Section className="pf-bleed pfm-runmail"><div>{title && <h2 className="pf-h2">{title}</h2>}{body && <p>{body}</p>}</div><Marquee seconds={Math.max(16, email.length)} label={email}>{[0, 1].map((copy) => <span key={copy} aria-hidden={copy > 0} inert={copy > 0}><Go href={`mailto:${email}`}>{email}</Go></span>)}</Marquee><p>{[phone, place].filter(Boolean).join(", ")}</p></Section>);
const Lanyard = withContact(({ owner, title, body, rows }) => { const moving = useMotion(); return <Section className="pfm-strap"><div>{title && <h2 className="pf-h2">{title}</h2>}<p className="pf-lede">{body}</p></div><div className={moving ? "is-moving" : ""}><i aria-hidden="true" /><div><strong>{owner.username}</strong>{owner.title && <span>{owner.title}</span>}<Rows rows={rows} /></div></div></Section>; });

// ── Mạng xã hội ───────────────────────────────────────────────────────
const withLinks = (View: (props: { links: Item[]; title: string }) => ReactNode): BlockView => function LinkLook({ p }) { const links = useLinks(p); const title = str(p, "title"); return links.length ? <View links={links} title={title} /> : <NoLinks title={title} />; };
const RunLinks = withLinks(({ links, title }) => <Section title={title} className="pf-bleed pfm-runlinks"><Marquee seconds={Math.max(16, links.length * 6)} label={title || undefined}>{links.map((item, index) => <Go key={index} href={item.url}>{item.name}</Go>)}</Marquee></Section>);
const StickerLinks = withLinks(({ links, title }) => <Section title={title}><ul className="pfm-stickers pfm-linkstickers">{links.map((item, index) => <li key={index} style={vars({ "--turn": `${[-4, 3, -2, 5][index % 4]}deg` })}><Go href={item.url}><Brand name={item.name} />{item.name}</Go></li>)}</ul></Section>);
const LinkOrbit = withLinks(({ links, title }) => { const moving = useMotion(); return <Section className="pfm-logoorbit pfm-linkorbit"><div className={moving ? "is-moving" : ""}><h2 className="pf-h2">{title}</h2><ul>{links.slice(0, 9).map((item, index, all) => <li key={index} style={vars({ "--a": `${(360 / all.length) * index}deg` })}><div><Go href={item.url}><Brand name={item.name} /><span>{item.name}</span></Go></div></li>)}</ul></div></Section>; });
const Dock = withLinks(({ links, title }) => {
  const [near, setNear] = useState(-1);
  const moving = useMotion();
  return <Section title={title} className="pf-center"><ul className={`pfm-dock ${moving ? "is-moving" : ""}`} onPointerLeave={() => setNear(-1)}>{links.map((item, index) => <li key={index} style={vars({ "--i": index, "--grow": near < 0 ? 0 : Math.max(0, 1 - Math.abs(index - near) * 0.5) })} onPointerEnter={(event) => event.pointerType === "mouse" && setNear(index)}><Go href={item.url}><Brand name={item.name} /><span>{item.name}</span></Go></li>)}</ul></Section>;
});
const LinkTiles = withLinks(({ links, title }) => <Section title={title}><ul className="pfm-linktiles">{links.map((item, index) => <li key={index}><Go href={item.url}><Brand name={item.name} /><strong>{item.name}</strong><span>{(item.url ?? "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</span></Go></li>)}</ul></Section>);
const LinkTree = withLinks(({ links, title }) => { const { data: { owner } } = useRender(); return <Section className="pfm-linktree"><strong>{owner.username}</strong>{title && <h2>{title}</h2>}<ul>{links.map((item, index) => <li key={index}><Go href={item.url}><Brand name={item.name} /><span>{item.name}</span></Go></li>)}</ul></Section>; });

// ── Nút tải CV ────────────────────────────────────────────────────────
const withCv = (View: (props: { title: string; button: ReactNode; words: string; url: string }) => ReactNode): BlockView => function CvLook({ p }) {
  const { mode } = useRender();
  const url = str(p, "url");
  if (mode === "public" && !safeHref(url)) return null;
  const words = str(p, "button");
  return <View title={str(p, "title")} words={words} url={url} button={<Action href={url} className="pf-btn-big">{words}</Action>} />;
};
const CvPaper = withCv(({ title, button }) => { const { data: { owner, experiences, skills } } = useRender(); return <Section className="pfm-cvpaper"><div><h2 className="pf-h2">{title}</h2>{button}</div><Stage><div aria-hidden="true"><strong>{owner.username}</strong><p>{owner.title}</p>{experiences.slice(0, 3).map((item) => <p key={item.id}><b>{item.position}</b>{item.company_name}</p>)}<p>{skills.slice(0, 6).map((item) => item.name).join(", ")}</p></div></Stage></Section>; });
const CvFolder = withCv(({ title, button }) => { const { data: { owner } } = useRender(); return <Section><div className="pfm-cvfolder"><span>{owner.username}</span><div><h2>{title}</h2>{button}</div></div></Section>; });
const CvCover = withCv(({ title, button }) => <Section className="pf-bleed pfm-cvcover"><div><h2>{title}</h2>{button}</div></Section>);
const CvPulse = withCv(({ title, button }) => { const moving = useMotion(); return <Section className="pf-center"><h2 className="pf-h2">{title}</h2><div className={`pfm-cvpulse ${moving ? "is-moving" : ""}`}><i aria-hidden="true" /><i aria-hidden="true" />{button}</div></Section>; });
const CvRing = withCv(({ title, words, url }) => { const moving = useMotion(); return <Section className="pf-center"><Go href={url} label={words} className={`pfm-cvring ${moving ? "is-moving" : ""}`}><CircleText text={title} /><strong aria-hidden="true">{words}</strong></Go><p className="pf-sr">{title}</p></Section>; });

// ── Dải phân cách ─────────────────────────────────────────────────────
const Strip = (name: string, pieces = 0): BlockView => function StripLook() { const moving = useMotion(); return <div className={`pfm-strip-${name} ${moving ? "is-moving" : ""}`} aria-hidden="true">{Array.from({ length: pieces }, (_, index) => <i key={index} style={vars({ "--i": index })} />)}</div>; };
const Pulse: BlockView = () => { const moving = useMotion(); const beat = "l30 0l8 -14l10 14l14 0l10 -46l16 84l12 -48l8 10l42 0"; return <div className={`pf-sec pfm-strip-pulse ${moving ? "is-moving" : ""}`} aria-hidden="true"><svg viewBox="0 0 1200 110" preserveAspectRatio="none"><path d={`M0 60${`${beat}l150 0`.repeat(4)}`} /></svg></div>; };
const Tape: BlockView = ({ p }) => { const title = str(p, "title"); return <div className="pfm-strip-tape"><Marquee seconds={Math.max(16, title.length / 2)} label={title}>{[0, 1, 2, 3].map((copy) => <span key={copy} aria-hidden={copy > 0}>{title}</span>)}</Marquee><Marquee reverse seconds={Math.max(16, title.length / 2)}>{[0, 1, 2, 3].map((copy) => <span key={copy} aria-hidden="true">{title}</span>)}</Marquee></div>; };

// ── Menu ──────────────────────────────────────────────────────────────
function useMenu(p: Parameters<BlockView>[0]["p"]) { const { nav, data } = useRender(); return { nav, name: str(p, "title") || data.owner.username }; }
const MenuTabs: BlockView = ({ p }) => { const t = useT(); const { nav, name } = useMenu(p); return <nav className="pf-menu pfm-menutabs" aria-label={t("Các phần trong trang")}><strong>{name}</strong><ul>{nav.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.label}</a></li>)}</ul></nav>; };
const MenuFold: BlockView = ({ p }) => { const t = useT(); const { nav, name } = useMenu(p); const [open, setOpen] = useState(false); return <nav className="pf-menu pfm-menufold" aria-label={t("Các phần trong trang")}><strong>{name}</strong><button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? t("Đóng") : "Menu"}</button><ul hidden={!open}>{nav.map((item) => <li key={item.id}><a href={`#${item.id}`} onClick={() => setOpen(false)}>{item.label}</a></li>)}</ul></nav>; };
const MenuRead: BlockView = ({ p }) => { const t = useT(); const { nav, name } = useMenu(p); return <nav className="pf-menu pfm-menuread" aria-label={t("Các phần trong trang")}><strong>{name}</strong><ul>{nav.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.label}</a></li>)}</ul><i aria-hidden="true" /></nav>; };

// ── Chân trang ────────────────────────────────────────────────────────
const FootRun: BlockView = ({ p }) => { const { data: { owner } } = useRender(); return <footer className="pfm-footrun"><Marquee seconds={26} label={owner.username}>{[0, 1].map((copy) => <strong key={copy} aria-hidden={copy > 0}>{owner.username}</strong>)}</Marquee><p>{str(p, "title")}</p><p><Go href={`mailto:${owner.email}`}>{owner.email}</Go></p></footer>; };
const FootStars: BlockView = ({ p }) => { const moving = useMotion(); const { data: { owner } } = useRender(); return <footer className={`pfm-footstars ${moving ? "is-moving" : ""}`}><div aria-hidden="true">{Array.from({ length: 34 }, (_, index) => <i key={index} style={vars({ left: `${(index * 61.8) % 100}%`, top: `${(index * 37.3) % 92}%`, "--i": index % 9, "--s": `${2 + (index % 4)}px` })} />)}</div><strong>{str(p, "title")}</strong><p>{owner.username}</p></footer>; };
const FootTop: BlockView = ({ p }) => { const t = useT(); const { nav, data: { owner } } = useRender(); return <footer className="pfm-foottop"><p>{str(p, "title")}</p>{nav[0] && <a href={`#${nav[0].id}`}>{t("Lên đầu trang")}</a>}<p>{owner.username}</p></footer>; };
const FootSign: BlockView = ({ p }) => { const { data: { owner } } = useRender(); return <footer className="pfm-footsign"><p>{str(p, "title")}</p><strong>{owner.username}</strong><p>{[owner.title, owner.location].filter(Boolean).join(", ")}</p></footer>; };
const FootBlock: BlockView = ({ p }) => { const { nav, data: { owner } } = useRender(); return <footer className="pfm-footblock"><strong>{str(p, "title")}</strong><ul>{nav.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.label}</a></li>)}</ul><p><span>{owner.username}</span><Go href={`mailto:${owner.email}`}>{owner.email}</Go></p></footer>; };

export const CLOSING: Record<string, Looks> = {
  text: { letter: Letter, dropcap: DropCap, newsprint: Newsprint, chalk: Chalk, typed: Typed, rising: Rising, crawl: Crawl },
  quote: { full: FullQuote, speech: Speech, postcard: Postcard, wave: WaveQuote, orbit: OrbitQuote, fill: FillQuote, neon: Neon, run: RunQuote },
  faq: { chat: ChatFaq, flip: FlipFaq, pick: PickFaq, big: BigFaq, notes: NoteFaq, auto: AutoFaq },
  table: { cards: CardTable, receipt: Receipt, menu: MenuCard, departures: Departures, lit: LitTable },
  contact: { envelope: Envelope, postcard: MailCard, big: BigMail, ringing: Ringing, compose: Compose, run: RunMail, lanyard: Lanyard },
  social: { run: RunLinks, stickers: StickerLinks, orbit: LinkOrbit, dock: Dock, tiles: LinkTiles, tree: LinkTree },
  cv: { paper: CvPaper, folder: CvFolder, cover: CvCover, pulse: CvPulse, ring: CvRing },
  divider: { zigzag: Strip("zigzag"), scallop: Strip("scallop"), stitch: Strip("stitch"), beads: Strip("beads", 9), stars: Strip("stars", 9), pulse: Pulse, tape: Tape },
  menu: { tabs: MenuTabs, fold: MenuFold, read: MenuRead },
  footer: { run: FootRun, stars: FootStars, top: FootTop, sign: FootSign, block: FootBlock },
};
