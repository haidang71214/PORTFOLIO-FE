"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Item, PortfolioData } from "../../types";
import { embedUrl, isPicture, list, monthYear, str, strings } from "../../utils";
import { useShown } from "../art";
import { Empty, Go, Marquee, Paragraphs, Pic, Section, splitList, useMotion, useRender, useScrollProgress, type BlockView } from "../base";
import { Highlight } from "../field";
import { Video } from "../work";
import { useT } from "@/i18n/page";
import { Flat, Stage, useTurn, vars, type Looks } from "./kit";

// ── Công nghệ sử dụng ─────────────────────────────────────────────────
interface Kit { name: string; tools: string[] }
const withTools = (View: (props: { groups: Kit[]; title: string }) => ReactNode): BlockView => function ToolLook({ p }) {
  const groups = list(p).map((item) => ({ name: item.name ?? "", tools: splitList(item.tools) })).filter((group) => group.tools.length);
  return groups.length ? <View groups={groups} title={str(p, "title")} /> : null;
};
/** Ký hiệu hai chữ như trong bảng tuần hoàn */
const symbol = (tool: string) => { const [first, second] = tool.split(/[\s.]+/); return second && /^[A-Z]/.test(second) ? first[0].toUpperCase() + second[0].toLowerCase() : first.slice(0, 2); };

const Periodic = withTools(({ groups, title }) => { let count = 0; return <Section title={title}><Stage className="pfm-periodic">{groups.map((group, row) => <div key={row}><h3>{group.name}</h3><ul>{group.tools.map((tool) => { count += 1; return <li key={tool} style={vars({ "--i": count })}><small>{count}</small><b aria-hidden="true">{symbol(tool)}</b><span>{tool}</span></li>; })}</ul></div>)}</Stage></Section>; });

const Spines = withTools(({ groups, title }) => <Section title={title}><div className="pfm-spines">{groups.map((group, row) => <div key={row}><ul>{group.tools.map((tool, index) => <li key={tool} style={vars({ "--h": `${[210, 176, 232, 194, 220][(index + row * 2) % 5]}px`, "--shade": `${[0, 34, 62, 18, 48][(index + row) % 5]}%` })}><span>{tool}</span></li>)}</ul><h3>{group.name}</h3></div>)}</div></Section>);

const Circuit = withTools(({ groups, title }) => <Section title={title}><Stage again className="pfm-circuit">{groups.map((group, row) => <div key={row}><h3>{group.name}</h3><ul>{group.tools.map((tool, index) => <li key={tool} style={vars({ "--i": row * 2 + index })}><i aria-hidden="true" /><span>{tool}</span></li>)}</ul></div>)}</Stage></Section>);

const Boot = withTools(({ groups, title }) => { let line = 0; return <Section><Stage className="pfm-boot">{title && <h2>{title}</h2>}{groups.map((group, row) => <div key={row}><h3 style={vars({ "--i": line++ })}>{group.name}</h3><ul>{group.tools.map((tool) => <li key={tool} style={vars({ "--i": line++ })}><span>{tool}</span><i aria-hidden="true" /><b>OK</b></li>)}</ul></div>)}</Stage></Section>; });

const Belts = withTools(({ groups, title }) => <Section title={title} className="pf-bleed pfm-belts">{groups.map((group, row) => <div key={row}><h3>{group.name}</h3><Marquee reverse={row % 2 === 1} seconds={Math.max(18, group.tools.length * 7)} label={group.name}>{Array.from({ length: Math.max(1, Math.ceil(6 / group.tools.length)) }, (_, copy) => group.tools.map((tool) => <span key={`${copy}${tool}`} aria-hidden={copy > 0}>{tool}</span>))}</Marquee></div>)}</Section>);

const Names = withTools(({ groups, title }) => <Section title={title}><dl className="pfm-names">{groups.map((group, row) => <div key={row}><dt>{group.name}</dt><dd>{group.tools.map((tool) => <span key={tool}>{tool}</span>)}</dd></div>)}</dl></Section>);

// ── Đoạn code ─────────────────────────────────────────────────────────
const withFiles = (View: (props: { files: { name: string; code: string }[]; title: string; body: string }) => ReactNode): BlockView => function FileLook({ p }) {
  const files = list(p).filter((item) => item.code).map((item) => ({ name: item.name ?? "", code: item.code ?? "" }));
  return files.length ? <View files={files} title={str(p, "title")} body={str(p, "body")} /> : null;
};
const LitCode = withFiles(({ files: [file], title, body }) => {
  const ref = useRef<HTMLDivElement>(null);
  const lines = file.code.split("\n");
  const [turn, setTurn] = useTurn(ref, 1300, lines.length > 1);
  const moving = useMotion();
  const now = turn % lines.length;
  return <Section title={title}>{body && <Paragraphs text={body} />}<div ref={ref} className={`pfm-litcode ${moving ? "is-moving" : ""}`}>{file.name && <p>{file.name}</p>}<pre>{lines.map((line, index) => <code key={index} className={index === now ? "is-lit" : ""} onPointerEnter={() => setTurn(index)}><small aria-hidden="true">{index + 1}</small><span><Highlight code={line || " "} /></span></code>)}</pre></div></Section>;
});
const Windows = withFiles(({ files, title, body }) => {
  const [front, setFront] = useState(0);
  return <Section title={title}>{body && <Paragraphs text={body} />}<div className="pfm-windows">{files.slice(0, 4).map((file, index, all) => { const depth = (index - front + all.length) % all.length; return <figure key={index} style={vars({ "--d": depth, zIndex: all.length - depth })} onClick={() => setFront(index)}><figcaption><button type="button" aria-pressed={depth === 0}>{file.name || `File ${index + 1}`}</button></figcaption><pre><code><Highlight code={file.code} /></code></pre></figure>; })}</div></Section>;
});
const Printout = withFiles(({ files: [file], title, body }) => <Section className="pfm-printout"><div>{title && <h2>{title}</h2>}{body && <Paragraphs text={body} />}<pre>{file.code.split("\n").map((line, index) => <code key={index}>{line || " "}</code>)}</pre>{file.name && <p>{file.name}</p>}</div></Section>);
const BigCode = withFiles(({ files: [file], title, body }) => <Section className="pf-bleed pfm-bigcode"><div>{title && <h2>{title}</h2>}<pre><code>{file.code}</code></pre>{body && <Paragraphs text={body} />}</div></Section>);

// ── Bài báo ───────────────────────────────────────────────────────────
type Article = PortfolioData["articles"][number];
const withArticles = (View: (props: { articles: Article[]; title: string }) => ReactNode): BlockView => function ArticleLook({ p }) {
  const t = useT();
  const { data: { articles } } = useRender();
  const title = str(p, "title");
  return articles.length ? <View articles={articles} title={title} /> : <Empty title={title} what={t("bài báo")} />;
};
const by = (item: Article) => [item.publisher_name, monthYear(item.published_at)].filter(Boolean).join(", ");
const Head = ({ item }: { item: Article }) => <h3><Go href={item.content_url}>{item.title}</Go></h3>;

const FrontPage = withArticles(({ articles: [first, ...rest], title }) => { const { data: { owner } } = useRender(); return <Section className="pfm-front"><div><h2>{title || owner.username}</h2><p className="pfm-front-date">{by(first)}</p><article>{isPicture(first.thumbnail_url) && <Pic src={first.thumbnail_url} />}<Head item={first} /><p>{first.summary}</p></article>{rest.map((item) => <article key={item.id}><Head item={item} /><p>{item.summary}</p><p className="pf-muted">{by(item)}</p></article>)}</div></Section>; });

const PressRun = withArticles(({ articles, title }) => <Section title={title}><Stage as="ul" className="pfm-pressrun">{articles.map((item, index) => <li key={item.id} style={vars({ "--i": index, "--turn": `${[-1.6, 1.2, -0.8, 1.8][index % 4]}deg` })}><b>{item.publisher_name}</b><Head item={item} />{isPicture(item.thumbnail_url) && <Pic src={item.thumbnail_url} className="pf-r169" />}<p>{item.summary}</p><p>{monthYear(item.published_at)}</p></li>)}</Stage></Section>);

const Headlines = withArticles(({ articles, title }) => {
  const [on, setOn] = useState(0);
  return <Section title={title} className="pfm-headlines"><div aria-hidden="true">{articles.map((item, index) => <Pic key={item.id} src={item.thumbnail_url ?? ""} className={index === on ? "is-on" : ""} />)}</div><ul>{articles.map((item, index) => <li key={item.id} className={index === on ? "is-on" : ""} onPointerEnter={() => setOn(index)} onFocus={() => setOn(index)}><Head item={item} /><p>{by(item)}</p></li>)}</ul></Section>;
});

const Covers = withArticles(({ articles, title }) => <Section title={title}><ul className="pfm-covers">{articles.map((item) => <li key={item.id}><Pic src={item.thumbnail_url ?? ""} /><b>{item.publisher_name}</b><div><Head item={item} /><p>{[item.category, monthYear(item.published_at)].filter(Boolean).join(", ")}</p></div></li>)}</ul></Section>);

const Broadcast = withArticles(({ articles, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 5200, articles.length > 1);
  const moving = useMotion();
  const at = turn % articles.length;
  const item = articles[at];
  return <Section title={title}><div ref={ref} className={`pfm-broadcast ${moving ? "is-moving" : ""}`}><Pic key={item.id} src={item.thumbnail_url ?? ""} /><div key={`${item.id}w`}><b>{item.publisher_name}</b><Head item={item} /><p>{item.summary}</p></div><ul>{articles.map((one, index) => <li key={one.id}><button type="button" aria-pressed={index === at} onClick={() => setTurn(index)}>{one.title}</button></li>)}</ul></div></Section>;
});

const Clothesline = withArticles(({ articles, title }) => { const moving = useMotion(); return <Section title={title} className="pf-bleed pfm-line"><ul className={moving ? "is-moving" : ""}>{articles.slice(0, 5).map((item, index) => <li key={item.id} style={vars({ "--i": index, "--turn": `${[-2.5, 2, -1.5, 3, -2][index]}deg` })}><Pic src={item.thumbnail_url ?? ""} className="pf-r43" /><Head item={item} /><p>{by(item)}</p></li>)}</ul></Section>; });

// ── Thành tựu bằng số liệu ────────────────────────────────────────────
type Achievement = PortfolioData["achievements"][number];
const amount = (item: Achievement) => Math.abs(Number(String(item.metric_value ?? "").replace(",", "."))) || 0;
const figure = (item: Achievement) => [item.metric_value, item.metric_unit].filter(Boolean).join(item.metric_unit === "%" ? "" : " ");
const where = (item: Achievement) => [item.organization, monthYear(item.achieved_at)].filter(Boolean).join(", ");
/** Chỉ những số cùng đơn vị mới so được với nhau */
function comparable(items: Achievement[]) {
  const units = items.map((item) => item.metric_unit ?? "");
  const count = (unit: string) => units.filter((one) => one === unit).length;
  const main = [...new Set(units)].sort((one, two) => count(two) - count(one))[0];
  const same = items.filter((item) => (item.metric_unit ?? "") === main);
  return { same, others: items.filter((item) => !same.includes(item)), most: Math.max(...same.map(amount)) || 1 };
}
const withNumbers = (View: (props: { items: Achievement[]; title: string }) => ReactNode): BlockView => function NumberLook({ p }) {
  const t = useT();
  const { data: { achievements } } = useRender();
  const title = str(p, "title");
  return achievements.length ? <View items={achievements} title={title} /> : <Empty title={title} what={t("thành tựu")} />;
};

const Digits = ({ text }: { text: string }) => <><span className="pf-sr">{text}</span><span aria-hidden="true" className="pfm-digits">{[...text].map((char, index) => /\d/.test(char) ? <i key={index} style={vars({ "--n": Number(char), "--i": index })}><b>{Array.from({ length: 10 }, (_, digit) => <span key={digit}>{digit}</span>)}</b></i> : <span key={index}>{char}</span>)}</span></>;
/** Đơn vị dài như "người đọc" đứng cỡ nhỏ cạnh con số, để không đè sang ô bên */
const Unit = ({ item }: { item: Achievement }) => item.metric_unit ? item.metric_unit === "%" ? <>%</> : <small className="pfm-unit"> {item.metric_unit}</small> : null;
const Odometer = withNumbers(({ items, title }) => <Section title={title}><Stage as="ul" className="pfm-odometer">{items.map((item) => <li key={item.id}><strong><Digits text={String(item.metric_value ?? "")} /><Unit item={item} /></strong><h3>{item.title}</h3><p className="pf-muted">{where(item)}</p></li>)}</Stage></Section>);

const Rings = withNumbers(({ items, title }) => <Section title={title}><Stage as="ul" className="pfm-rings">{items.map((item, index) => <li key={item.id} style={vars({ "--i": index })}><div><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" />{item.metric_unit === "%" && <circle cx="60" cy="60" r="52" pathLength={100} strokeDasharray={`${Math.min(100, amount(item))} 100`} />}</svg><strong>{item.metric_value}<Unit item={item} /></strong></div><h3>{item.title}</h3><p className="pf-muted">{where(item)}</p></li>)}</Stage></Section>);

const GiantNumbers = withNumbers(({ items, title }) => <Section title={title}><ul className="pfm-giantnum">{items.map((item) => <li key={item.id}><strong>{item.metric_value}<Unit item={item} /></strong><div><h3>{item.title}</h3>{item.description && <p>{item.description}</p>}<p className="pf-muted">{where(item)}</p></div></li>)}</ul></Section>);

const Others = ({ items }: { items: Achievement[] }) => items.length > 0 && <ul className="pf-stats pf-gap-top">{items.map((item) => <li key={item.id}><strong>{figure(item)}</strong><span>{item.title}</span></li>)}</ul>;
const Balloons = withNumbers(({ items, title }) => {
  const units = comparable(items);
  // Mỗi số một đơn vị thì không so được: thả hết lên cùng một độ cao thay vì chỉ một quả đứng lẻ
  const { same, others } = units.same.length > 1 ? units : { same: items, others: [] };
  const height = (item: Achievement) => units.same.length > 1 ? amount(item) / units.most : 0.75;
  return <Section title={title}><Stage as="ul" className="pfm-balloons">{same.slice(0, 7).map((item, index) => <li key={item.id} style={vars({ "--i": index, "--up": height(item) })}><div><strong>{item.metric_value}<Unit item={item} /></strong><i aria-hidden="true" /></div><h3>{item.title}</h3></li>)}</Stage><Others items={others} /></Section>;
});

const Peaks = withNumbers(({ items, title }) => {
  const { same, others, most } = comparable(items);
  if (same.length < 2) return <Section title={title}><Others items={items} /></Section>;
  const points = [...same].sort((one, two) => (one.achieved_at ?? "").localeCompare(two.achieved_at ?? "")).slice(-8);
  const at = (item: Achievement, index: number) => [((index + 0.5) / points.length) * 1000, 300 - (amount(item) / most) * 250];
  const line = points.map((item, index) => at(item, index).join(" ")).join(" L ");
  return <Section title={title}><Stage className="pfm-peaks" style={vars({ "--n": points.length })}><svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path d={`M ${at(points[0], 0)[0]} 300 L ${line} L ${at(points[points.length - 1], points.length - 1)[0]} 300 Z`} /><path d={`M ${line}`} pathLength={100} /></svg><ul>{points.map((item, index) => <li key={item.id} style={vars({ "--i": index, "--y": `${(amount(item) / most) * 83.3}%` })}><div><strong>{figure(item)}</strong><i aria-hidden="true" /></div><h3>{item.title}</h3><p className="pf-muted">{monthYear(item.achieved_at)}</p></li>)}</ul></Stage><Others items={others} /></Section>;
});

const Scoreboard = withNumbers(({ items, title }) => <Section><Stage className="pfm-scoreboard">{title && <h2>{title}</h2>}<ul>{items.map((item, row) => <li key={item.id}><span>{item.title}</span><strong><span className="pf-sr">{figure(item)}</span>{[...figure(item)].map((char, index) => <b key={index} aria-hidden="true" style={vars({ "--i": row * 3 + index })}>{char}</b>)}</strong></li>)}</ul></Stage></Section>);

const Billboard = withNumbers(({ items, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 3600, items.length > 1);
  const at = turn % items.length;
  return <Section className="pf-bleed pfm-billboard"><div ref={ref}>{title && <h2>{title}</h2>}<div>{items.map((item, index) => <div key={item.id} className={index === at ? "is-on" : ""} aria-hidden={index !== at}><strong style={vars({ "--n": figure(item).length })}>{figure(item)}</strong><p>{item.title}</p><p>{where(item)}</p></div>)}</div><div className="pfm-billboard-dots">{items.map((item, index) => <button key={item.id} type="button" aria-label={item.title} aria-pressed={index === at} onClick={() => setTurn(index)} />)}</div></div></Section>;
});

// ── Nghiên cứu ────────────────────────────────────────────────────────
type Paper = PortfolioData["research"][number];
const withResearch = (View: (props: { papers: Paper[]; title: string }) => ReactNode): BlockView => function ResearchLook({ p }) {
  const t = useT();
  const { data: { research } } = useRender();
  const title = str(p, "title");
  return research.length ? <View papers={research} title={title} /> : <Empty title={title} what={t("nghiên cứu")} />;
};
const Source = ({ paper }: { paper: Paper }) => <p>{[paper.organization, monthYear(paper.published_at)].filter(Boolean).join(", ")}</p>;

const Pages = withResearch(({ papers, title }) => <Section title={title}><ul className="pfm-pages">{papers.map((paper) => <li key={paper.id}><h3><Go href={paper.file_url}>{paper.title}</Go></h3><Source paper={paper} /><p>{paper.summary}</p></li>)}</ul></Section>);
const Drawer = withResearch(({ papers, title }) => <Section title={title}><ul className="pfm-drawer">{papers.map((paper, index) => <li key={paper.id} style={vars({ "--i": index })}><span>{(paper.published_at ?? "").slice(0, 4)}</span><h3><Go href={paper.file_url}>{paper.title}</Go></h3><p>{paper.summary}</p><Source paper={paper} /></li>)}</ul></Section>);
const Marker = withResearch(({ papers, title }) => <Section title={title} narrow><ul className="pfm-marker">{papers.map((paper) => <li key={paper.id}><Stage><h3><Go href={paper.file_url}>{paper.title}</Go></h3><p>{paper.summary}</p><Source paper={paper} /></Stage></li>)}</ul></Section>);
const Findings = withResearch(({ papers, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 5000, papers.length > 1);
  const at = turn % papers.length;
  return <Section title={title}><div ref={ref} className="pfm-findings"><ol>{papers.map((paper, index) => <li key={paper.id}><button type="button" aria-pressed={index === at} onClick={() => setTurn(index)}>{paper.title}</button></li>)}</ol><div>{papers.map((paper, index) => <article key={paper.id} className={index === at ? "is-on" : ""} aria-hidden={index !== at} inert={index !== at}><p>{paper.summary}</p><Source paper={paper} /><h3><Go href={paper.file_url}>{paper.title}</Go></h3></article>)}</div></div></Section>;
});

// ── Bảng ý tưởng ──────────────────────────────────────────────────────
const withMood = (View: (props: { images: string[]; colors: string[]; title: string; alt: (index: number) => string }) => ReactNode): BlockView => function MoodLook({ p }) {
  const t = useT();
  const { mode } = useRender();
  const chosen = strings(p, "images").filter(isPicture);
  const colors = strings(p, "colors").map((color) => color.trim()).filter((color) => /^#[0-9a-f]{6}$/i.test(color));
  const images = chosen.length || mode === "public" ? chosen : ["", "", "", ""];
  return images.length || colors.length ? <View images={images} colors={colors} title={str(p, "title")} alt={(index) => t("Ảnh {}", index + 1)} /> : null;
};
const Pinned = withMood(({ images, colors, title, alt }) => <Section title={title}><div className="pfm-moodpins">{images.slice(0, 9).map((image, index) => <figure key={index} style={vars({ "--turn": `${[-4, 3, -2, 5, -3, 2][index % 6]}deg` })}><Pic src={image} alt={alt(index)} /></figure>)}{colors.map((color, index) => <span key={color + index} style={vars({ "--turn": `${[5, -4, 3, -6][index % 4]}deg`, background: color })}><b>{color}</b></span>)}</div></Section>);
const Afloat = withMood(({ images, colors, title, alt }) => {
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  useScrollProgress(ref, moving, (progress, element) => element.style.setProperty("--p", (progress - 0.5).toFixed(3)));
  return <Section className="pf-bleed"><div ref={ref} className={`pfm-afloat ${moving ? "is-moving" : ""}`}><h2 className="pf-h2">{title}</h2>{images.slice(0, 7).map((image, index) => <div key={index} style={vars({ "--i": index, "--depth": [90, 260, 160, 340, 120, 220, 300][index] })}><Pic src={image} alt={alt(index)} /></div>)}{colors.slice(0, 5).map((color, index) => <i key={index} aria-hidden="true" style={vars({ "--i": index, background: color })} />)}</div></Section>;
});
const Paint = withMood(({ images, colors, title, alt }) => <Section title={title}><Stage className="pfm-paint"><ul>{colors.map((color, index) => <li key={index} style={vars({ "--i": index, "--h": `${[100, 76, 90, 62, 84, 70][index % 6]}%` })}><i style={{ background: color }} /><b>{color}</b></li>)}</ul>{images.length > 0 && <div>{images.slice(0, 4).map((image, index) => <Pic key={index} src={image} alt={alt(index)} className="pf-r11" />)}</div>}</Stage></Section>);
const Cards = withMood(({ images, colors, title, alt }) => <Section title={title}><ul className="pfm-colorcards">{images.map((image, index) => { const color = colors.length ? colors[index % colors.length] : ""; return <li key={index}><Pic src={image} alt={alt(index)} className="pf-r11" /><div style={color ? { background: color } : undefined} /><b>{color}</b></li>; })}</ul></Section>);
const Blend = withMood(({ images, colors, title, alt }) => { const moving = useMotion(); return <Section className="pf-bleed"><div className={`pfm-blend ${moving ? "is-moving" : ""}`} style={colors.length > 1 ? { backgroundImage: `linear-gradient(100deg, ${[...colors, colors[0]].join(", ")})` } : undefined}><h2 className="pf-h2">{title}</h2><div>{images.slice(0, 3).map((image, index) => <Pic key={index} src={image} alt={alt(index)} className="pf-r45" />)}</div><ul>{colors.map((color, index) => <li key={index}><i style={{ background: color }} />{color}</li>)}</ul></div></Section>; });

// ── Showreel ──────────────────────────────────────────────────────────
interface ReelProps { title: string; role: string; url: string; shots: Item[] }
const withReel = (View: (props: ReelProps) => ReactNode): BlockView => function ReelLook({ p }) {
  const { mode } = useRender();
  const url = str(p, "url");
  if (mode === "public" && !embedUrl(url)) return null;
  return <View title={str(p, "title")} role={str(p, "role")} url={url} shots={list(p).filter((item) => item.name)} />;
};
const Shots = ({ shots }: { shots: Item[] }) => shots.length > 0 && <ol>{shots.map((shot, index) => <li key={index} style={vars({ "--i": index })}><span>{shot.time}</span><strong>{shot.name}</strong><p>{shot.work}</p></li>)}</ol>;
const Slate = withReel(({ title, role, url, shots }) => <Section className="pfm-slate"><Stage><i aria-hidden="true" /><i aria-hidden="true" /><div><h2>{title}</h2>{role && <p>{role}</p>}</div><Video url={url} name={title} /><Shots shots={shots} /></Stage></Section>);
const CutList = withReel(({ title, role, url, shots }) => <Section className="pfm-cutlist"><h2 className="pf-h2">{title}</h2>{role && <p className="pf-lede">{role}</p>}<Video url={url} name={title} /><Stage><Shots shots={shots} /></Stage></Section>);
const Beam = withReel(({ title, role, url, shots }) => { const moving = useMotion(); return <Section className="pf-bleed pfm-beam"><div className={moving ? "is-moving" : ""}><Video url={url} name={title} /><i aria-hidden="true" /><div><h2 className="pf-h2">{title}</h2>{role && <p>{role}</p>}<Shots shots={shots} /></div></div></Section>; });

// ── Nhân vật ──────────────────────────────────────────────────────────
const withViews = (View: (props: { views: Item[]; title: string; role: string; body: string }) => ReactNode): BlockView => function CastLook({ p }) {
  const views = useShown(list(p));
  return views.length ? <View views={views} title={str(p, "title")} role={str(p, "role")} body={str(p, "body")} /> : null;
};
const HeroCard = withViews(({ views: [main, ...rest], title, role, body }) => <Section className="pfm-herocard"><div><Pic src={main.image} alt={title} /><div><h2>{title}</h2>{role && <p>{role}</p>}</div></div><div><Paragraphs text={body} className="pf-lede" />{rest.length > 0 && <ul>{rest.map((view, index) => <li key={index}><Pic src={view.image} alt={view.name ?? ""} className="pf-r11" /><span>{view.name}</span></li>)}</ul>}</div></Section>);
const Entrance = withViews(({ views: [main], title, role, body }) => <Section className="pf-bleed pfm-entrance"><Stage><i aria-hidden="true" /><Pic src={main.image} alt={title} /><div><h2 className="pf-h1">{title}</h2>{role && <p className="pf-role">{role}</p>}<Paragraphs text={body} /></div></Stage></Section>);
const Select = withViews(({ views, title, role, body }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 3000, views.length > 1);
  const at = turn % views.length;
  const moving = useMotion();
  return <Section className="pfm-select"><div ref={ref} className={moving ? "is-moving" : ""}><Pic key={at} src={views[at].image} alt={views[at].name ?? title} /><div><h2 className="pf-h2">{title}</h2>{role && <p className="pf-role">{role}</p>}<Paragraphs text={body} /><p className="pfm-select-name">{views[at].name}</p><ul>{views.map((view, index) => <li key={index}><button type="button" aria-label={view.name || title} aria-pressed={index === at} onClick={() => setTurn(index)}><Flat src={view.image} width={480} /></button></li>)}</ul></div></div></Section>;
});
const Passport = withViews(({ views: [main, ...rest], title, role, body }) => <Section className="pfm-passport"><div><Pic src={main.image} alt={title} /><div><h2>{title}</h2>{role && <p>{role}</p>}<Paragraphs text={body} /></div>{rest.length > 0 && <ul>{rest.slice(0, 5).map((view, index) => <li key={index}><Pic src={view.image} alt="" /><span>{view.name}</span></li>)}</ul>}</div></Section>);

// ── Từ phác thảo tới hoàn thiện ───────────────────────────────────────
const withStages = (View: (props: { stages: Item[]; title: string }) => ReactNode): BlockView => function StageLook({ p }) {
  const stages = useShown(list(p));
  return stages.length ? <View stages={stages} title={str(p, "title")} /> : null;
};
const Easel = withStages(({ stages, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 2800, stages.length > 1);
  // Khi đứng yên thì cho xem bản cuối trước
  const moving = useMotion();
  const at = moving ? turn % stages.length : (turn + stages.length - 1) % stages.length;
  return <Section title={title}><div ref={ref} className="pfm-easel"><div>{stages.map((stage, index) => <Pic key={index} src={stage.image} alt={index === at ? stage.name ?? "" : ""} className={index <= at ? "is-on" : ""} />)}</div><ol>{stages.map((stage, index) => <li key={index}><button type="button" aria-pressed={index === at} onClick={() => setTurn(moving ? index : index + 1)}><strong>{stage.name}</strong><span>{stage.body}</span></button></li>)}</ol></div></Section>;
});
const Sheets = withStages(({ stages, title }) => <Section title={title}><Stage as="ol" again className="pfm-sheets" style={vars({ "--n": stages.length })}>{stages.map((stage, index) => <li key={index} style={vars({ "--i": index })}><Pic src={stage.image} alt="" /><strong>{stage.name}</strong></li>)}</Stage></Section>);
const Slices = withStages(({ stages, title }) => { const shown = stages.slice(0, 6); return <Section title={title}><div className="pfm-slices" style={vars({ "--n": shown.length })}>{shown.map((stage, index) => <figure key={index} style={vars({ "--i": index })}><div><Flat src={stage.image} width={1536} /></div><figcaption><strong>{stage.name}</strong>{stage.body && <span>{stage.body}</span>}</figcaption></figure>)}</div></Section>; });
const Stairs = withStages(({ stages, title }) => <Section title={title}><ol className="pfm-climb">{stages.map((stage, index) => <li key={index} style={vars({ "--i": index, "--n": stages.length })}><Pic src={stage.image} alt="" className="pf-r43" /><strong>{stage.name}</strong>{stage.body && <span>{stage.body}</span>}</li>)}</ol></Section>);
const Peel = withStages(({ stages, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  const last = stages.length - 1;
  useScrollProgress(ref, moving, (progress, element) => element.style.setProperty("--p", (Math.min(1, Math.max(0, (progress - 0.12) * 1.32)) * last).toFixed(3)));
  return <Section title={title}><div ref={ref} className="pfm-peel" style={vars({ "--p": last })}><div>{stages.map((stage, index) => <div key={index} style={vars({ "--i": index })}><Pic src={stage.image} alt={stage.name ?? ""} /></div>)}</div><ol>{stages.map((stage, index) => <li key={index}><strong>{stage.name}</strong>{stage.body && <span>{stage.body}</span>}</li>)}</ol></div></Section>;
});

// ── Tủ game ───────────────────────────────────────────────────────────
const withGames = (View: (props: { games: Item[]; title: string }) => ReactNode): BlockView => function GameLook({ p }) {
  const games = list(p).filter((item) => item.name);
  return games.length ? <View games={games} title={str(p, "title")} /> : null;
};
const about = (game: Item) => [game.platform, game.year].filter(Boolean).join(", ");
const StartMenu = withGames(({ games, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 3400, games.length > 1);
  const at = turn % games.length;
  const moving = useMotion();
  return <Section className="pf-bleed pfm-startmenu"><div ref={ref} className={moving ? "is-moving" : ""}>{games.map((game, index) => <Pic key={index} src={game.image} className={index === at ? "is-on" : ""} />)}<div>{title && <h2>{title}</h2>}<ul>{games.map((game, index) => <li key={index} className={index === at ? "is-on" : ""} onPointerEnter={() => setTurn(index)}><i aria-hidden="true" /><h3><Go href={game.url}>{game.name}</Go></h3><p>{[game.role, about(game)].filter(Boolean).join(", ")}</p></li>)}</ul></div></div></Section>;
});
const CoverFlow = withGames(({ games, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 2800, games.length > 1);
  const half = Math.floor(games.length / 2);
  const at = turn % games.length;
  return <Section title={title}><div ref={ref} className="pfm-coverflow"><ul>{games.map((game, index) => { const far = ((((index - turn + half) % games.length) + games.length) % games.length) - half; return <li key={index} aria-hidden={far !== 0} style={vars({ "--far": far, "--side": Math.sign(far), "--abs": Math.abs(far), zIndex: 10 - Math.abs(far) })} onClick={() => setTurn(index)}><Flat src={game.image} /></li>; })}</ul><h3><Go href={games[at].url}>{games[at].name}</Go></h3><p>{games[at].role}</p><p className="pf-muted">{about(games[at])}</p></div></Section>;
});
const Discs = withGames(({ games, title }) => { const moving = useMotion(); return <Section title={title}><ul className={`pfm-discs ${moving ? "is-moving" : ""}`}>{games.map((game, index) => <li key={index} style={vars({ "--i": index })}><div><i aria-hidden="true"><Flat src={game.image} width={480} /></i><Pic src={game.image} alt="" /></div><h3><Go href={game.url}>{game.name}</Go></h3><p>{game.role}</p><p className="pf-muted">{about(game)}</p></li>)}</ul></Section>; });
const Cartridges = withGames(({ games, title }) => <Section title={title}><ul className="pfm-cartridges">{games.map((game, index) => <li key={index}><div><b>{game.platform}</b><Pic src={game.image} alt="" className="pf-r43" /><h3><Go href={game.url}>{game.name}</Go></h3></div><p>{game.role}</p><p className="pf-muted">{game.year}</p></li>)}</ul></Section>);
const Marathon = withGames(({ games, title }) => <Section title={title} className="pf-bleed pfm-marathon"><Marquee seconds={Math.max(24, games.length * 10)} label={title || undefined}>{games.map((game, index) => <article key={index}><Pic src={game.image} alt="" /><div><h3><Go href={game.url}>{game.name}</Go></h3><p>{[game.role, about(game)].filter(Boolean).join(", ")}</p></div></article>)}</Marquee></Section>);

// ── Storyboard ────────────────────────────────────────────────────────
const Comic = withStages(({ stages, title }) => <Section title={title}><ol className="pfm-comic">{stages.map((panel, index) => <li key={index}><Pic src={panel.image} alt="" />{panel.body && <p>{panel.body}</p>}</li>)}</ol></Section>);
const Reel = withStages(({ stages, title }) => <Section title={title} className="pf-bleed pfm-boardreel"><Marquee seconds={Math.max(24, stages.length * 9)} label={title || undefined}>{stages.map((panel, index) => <figure key={index}><Pic src={panel.image} alt="" className="pf-r169" /><figcaption><b>{index + 1}</b>{panel.body}</figcaption></figure>)}</Marquee></Section>);
const FlipPad = withStages(({ stages, title }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 1700, stages.length > 1);
  const t = useT();
  const at = turn % stages.length;
  return <Section title={title}><div ref={ref} className="pfm-flippad"><div>{stages.map((panel, index) => <div key={index} className={index < at ? "is-turned" : ""} style={{ zIndex: stages.length - index }} aria-hidden={index !== at}><Pic src={panel.image} alt={panel.body ?? ""} /></div>)}</div><p>{stages[at].body}</p>{stages.length > 1 && <button type="button" className="pf-btn pf-btn-soft" onClick={() => setTurn(turn + 1)}>{t("Tiếp")}</button>}</div></Section>;
});
const Unroll = withStages(({ stages, title }) => <Section title={title}><ol className="pfm-unroll">{stages.map((panel, index) => <li key={index}><Stage><div><Pic src={panel.image} alt="" className="pf-r169" /></div><p>{panel.body}</p></Stage></li>)}</ol></Section>);

export const TRADE: Record<string, Looks> = {
  techstack: { periodic: Periodic, spines: Spines, circuit: Circuit, boot: Boot, belts: Belts, names: Names },
  code: { lit: LitCode, windows: Windows, printout: Printout, big: BigCode },
  articles: { front: FrontPage, pressrun: PressRun, headlines: Headlines, covers: Covers, broadcast: Broadcast, line: Clothesline },
  metrics: { odometer: Odometer, rings: Rings, giant: GiantNumbers, balloons: Balloons, peaks: Peaks, scoreboard: Scoreboard, billboard: Billboard },
  research: { pages: Pages, drawer: Drawer, marker: Marker, findings: Findings },
  moodboard: { pins: Pinned, afloat: Afloat, paint: Paint, cards: Cards, blend: Blend },
  showreel: { slate: Slate, cutlist: CutList, beam: Beam },
  character: { card: HeroCard, entrance: Entrance, select: Select, passport: Passport },
  process: { easel: Easel, sheets: Sheets, slices: Slices, stairs: Stairs, peel: Peel },
  games: { start: StartMenu, flow: CoverFlow, discs: Discs, cartridge: Cartridges, marathon: Marathon },
  storyboard: { comic: Comic, reel: Reel, flip: FlipPad, unroll: Unroll },
};
