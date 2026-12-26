"use client";

import { useEffect, useRef, useState } from "react";
import { isPicture, list, monthYear, str, strings } from "../utils";
import { Empty, Go, Marquee, Paragraphs, Pic, Section, splitList, useMotion, useRender, useSeen, type BlockView } from "./base";
import { useT } from "@/i18n/page";

export const TechStack: BlockView = ({ p, v }) => {
  const groups = list(p);
  const title = str(p, "title");
  if (v === "table") return <Section title={title} narrow><ul className="pf-lines">{groups.map((group, index) => <li key={index} className="pf-line-group"><span>{group.name}</span><span>{splitList(group.tools).join(", ")}</span></li>)}</ul></Section>;
  if (v === "layers") return <Section title={title}><ol className="pf-skill-layers">{groups.map((group, index) => <li key={index}><h3 className="pf-h3">{group.name}</h3><ul className="pf-chips">{splitList(group.tools).map((tool) => <li key={tool}>{tool}</li>)}</ul></li>)}</ol></Section>;
  return <Section title={title}><ul className="pf-cells">{groups.flatMap((group) => splitList(group.tools).map((tool) => <li key={`${group.name}-${tool}`}><strong>{tool}</strong><span>{group.name}</span></li>))}</ul></Section>;
};

// ── Đoạn code ─────────────────────────────────────────────────────────
const TOKENS = /(\/\/.*|#.*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|if|else|for|while|import|from|export|default|class|new|async|await|def|public|private|static|void|int|string|type|interface)\b|\b(\d+(?:\.\d+)?)\b/g;

export function Highlight({ code }: { code: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKENS)) {
    parts.push(code.slice(last, match.index));
    const [whole, quoted, keyword] = match;
    parts.push(<i key={match.index} className={quoted ? (/^(\/\/|#)/.test(quoted) ? "c" : "s") : keyword ? "k" : "n"}>{whole}</i>);
    last = match.index + whole.length;
  }
  parts.push(code.slice(last));
  return <>{parts}</>;
}

function CodePanel({ name, code, typing }: { name: string; code: string; typing?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeen(ref);
  const moving = useMotion();
  const active = Boolean(typing && moving);
  const [count, setCount] = useState(0);
  const done = count >= code.length;
  useEffect(() => { setCount(0); }, [code]);
  useEffect(() => {
    if (!active || !seen || done) return;
    const timer = setInterval(() => setCount((value) => value + 2), 40);
    return () => clearInterval(timer);
  }, [active, seen, done]);
  return (
    <figure ref={ref} className="pf-code">
      {name && <figcaption>{name}</figcaption>}
      <pre>
        <code>{active
          // Phần chưa gõ vẫn giữ chỗ để trang không nhảy
          ? <><Highlight code={code.slice(0, count)} />{!done && <span className="pf-caret" aria-hidden="true" />}<span className="pf-untyped">{code.slice(count)}</span></>
          : <Highlight code={code} />}</code>
      </pre>
    </figure>
  );
}

export const Code: BlockView = ({ p, v }) => {
  const files = list(p);
  const title = str(p, "title");
  const body = str(p, "body");
  const [active, setActive] = useState(0);
  if (!files.length) return null;
  const file = files[Math.min(active, files.length - 1)];
  if (v === "split") return <Section className="pf-two">{<div>{title && <h2 className="pf-h2">{title}</h2>}<Paragraphs text={body} /></div>}<CodePanel name={files[0].name} code={files[0].code ?? ""} /></Section>;
  if (v === "tabs") return <Section title={title}>{body && <Paragraphs text={body} />}<div className="pf-tabs">{files.map((item, index) => <button key={index} type="button" aria-pressed={item === file} onClick={() => setActive(index)}>{item.name || `File ${index + 1}`}</button>)}</div><CodePanel name="" code={file.code ?? ""} /></Section>;
  return <Section title={title}>{body && <Paragraphs text={body} />}<CodePanel name={files[0].name} code={files[0].code ?? ""} typing={v === "typing"} /></Section>;
};

// ── Bài báo ───────────────────────────────────────────────────────────
export const Articles: BlockView = ({ p, v }) => {
  const t = useT();
  const { data: { articles } } = useRender();
  const title = str(p, "title");
  if (!articles.length) return <Empty title={title} what={t("bài báo")} />;
  type Article = (typeof articles)[number];
  const meta = (item: Article) => <p className="pf-muted">{[item.publisher_name, monthYear(item.published_at)].filter(Boolean).join(", ")}</p>;
  const words = (item: Article, summary = true) => <div><h3 className="pf-h3"><Go href={item.content_url}>{item.title}</Go></h3>{summary && item.summary && <p>{item.summary}</p>}{meta(item)}</div>;
  if (v === "ticker") return <Section title={title} className="pf-bleed"><div className="pf-news"><Marquee seconds={articles.length * 9} label={title}>{articles.map((item) => <Go key={item.id} href={item.content_url}><strong>{item.publisher_name}</strong>{item.title}</Go>)}</Marquee></div></Section>;
  if (v === "lead") {
    const [first, ...rest] = articles;
    return <Section title={title}><div className="pf-lead"><article>{isPicture(first.thumbnail_url) && <Pic src={first.thumbnail_url} alt="" className="pf-r169" />}<h3><Go href={first.content_url}>{first.title}</Go></h3>{first.summary && <p className="pf-lede">{first.summary}</p>}{meta(first)}</article>{rest.length > 0 && <ul>{rest.map((item) => <li key={item.id}>{words(item, false)}</li>)}</ul>}</div></Section>;
  }
  if (v === "cards") return <Section title={title}><ul className="pf-grid">{articles.map((item) => <li key={item.id} className="pf-card">{isPicture(item.thumbnail_url) && <Pic src={item.thumbnail_url} alt="" className="pf-r169" />}{words(item)}</li>)}</ul></Section>;
  if (v === "clippings") return <Section title={title}><ul className="pf-clips">{articles.map((item) => <li key={item.id}><b>{item.publisher_name}</b><h3><Go href={item.content_url}>{item.title}</Go></h3>{item.summary && <p>{item.summary}</p>}<span>{monthYear(item.published_at)}</span></li>)}</ul></Section>;
  return <Section title={title}><ul className="pf-plist">{articles.map((item) => <li key={item.id}>{words(item)}{item.category && <span className="pf-muted">{item.category}</span>}</li>)}</ul></Section>;
};

// ── Thành tựu bằng số liệu ────────────────────────────────────────────
export const Metrics: BlockView = ({ p, v }) => {
  const t = useT();
  const { data: { achievements } } = useRender();
  const title = str(p, "title");
  const ref = useRef<HTMLUListElement>(null);
  const seen = useSeen(ref);
  const moving = useMotion();
  if (!achievements.length) return <Empty title={title} what={t("thành tựu")} />;
  const value = (item: (typeof achievements)[number]) => [item.metric_value, item.metric_unit].filter(Boolean).join(item.metric_unit === "%" ? "" : " ");
  const amount = (item: (typeof achievements)[number]) => Math.abs(Number(String(item.metric_value ?? "").replace(",", "."))) || 0;
  // Biểu đồ chỉ vẽ các số cùng đơn vị, số khác đơn vị thì ghi riêng bên dưới
  const units = achievements.map((item) => item.metric_unit ?? "");
  const mainUnit = [...new Set(units)].sort((x, y) => units.filter((unit) => unit === y).length - units.filter((unit) => unit === x).length)[0];
  const charted = achievements.filter((item) => (item.metric_unit ?? "") === mainUnit);
  const others = achievements.filter((item) => (item.metric_unit ?? "") !== mainUnit);
  const most = Math.max(...charted.map(amount)) || 1;
  const share = (item: (typeof achievements)[number]) => amount(item) / most;
  const rest = others.length > 0 && <ul className="pf-stats pf-gap-top">{others.map((item) => <li key={item.id}><strong>{value(item)}</strong><span>{item.title}</span></li>)}</ul>;
  if (v === "table") return <Section title={title}><div className="pf-scroll"><table className="pf-table"><thead><tr><th>{t("Kết quả")}</th><th>{t("Số liệu")}</th><th>{t("Nơi làm")}</th><th>{t("Thời gian")}</th></tr></thead><tbody>{achievements.map((item) => <tr key={item.id}><td><strong>{item.title}</strong></td><td>{value(item)}</td><td>{item.organization}</td><td>{monthYear(item.achieved_at)}</td></tr>)}</tbody></table></div></Section>;
  // Chỉ còn một cột thì không so được gì, ghi số cho rõ
  if ((v === "bars" || v === "grow") && charted.length < 2) return <Section title={title}><ul className="pf-stats">{achievements.map((item) => <li key={item.id}><strong>{value(item)}</strong><span>{item.title}</span></li>)}</ul></Section>;
  if (v === "bars") return <Section title={title}><ul className="pf-hbars">{charted.map((item) => <li key={item.id}><span>{item.title}</span><span className="pf-bar"><i style={{ transform: `scaleX(${share(item)})` }} /></span><strong>{value(item)}</strong></li>)}</ul>{rest}</Section>;
  if (v === "grow") return <Section title={title}><ul ref={ref} className="pf-vbars">{charted.slice(0, 8).map((item, index) => <li key={item.id}><strong>{value(item)}</strong><span className="pf-vbar"><i style={{ transform: `scaleY(${!moving || seen ? Math.max(0.03, share(item)) : 0})`, transitionDelay: `${index * 70}ms` }} /></span><span>{item.title}</span></li>)}</ul>{rest}</Section>;
  return <Section title={title}><ul className="pf-grid">{achievements.map((item) => <li key={item.id} className="pf-card pf-metric"><strong>{value(item)}</strong><h3 className="pf-h3">{item.title}</h3>{item.description && <p>{item.description}</p>}<p className="pf-muted">{[item.organization, monthYear(item.achieved_at)].filter(Boolean).join(", ")}</p></li>)}</ul></Section>;
};

export const Research: BlockView = ({ p, v }) => {
  const t = useT();
  const { data: { research } } = useRender();
  const title = str(p, "title");
  if (!research.length) return <Empty title={title} what={t("nghiên cứu")} />;
  const meta = (item: (typeof research)[number]) => <p className="pf-muted">{[item.organization, monthYear(item.published_at)].filter(Boolean).join(", ")}</p>;
  if (v === "cards") return <Section title={title}><ul className="pf-grid">{research.map((item) => <li key={item.id} className="pf-card"><h3 className="pf-h3"><Go href={item.file_url}>{item.title}</Go></h3>{meta(item)}</li>)}</ul></Section>;
  if (v === "abstract") return <Section title={title}><ul className="pf-rows">{research.map((item) => <li key={item.id}><div><h3 className="pf-h3"><Go href={item.file_url}>{item.title}</Go></h3>{meta(item)}</div><p>{item.summary}</p></li>)}</ul></Section>;
  return <Section title={title} narrow><ol className="pf-refs">{research.map((item) => <li key={item.id}><Go href={item.file_url}><strong>{item.title}</strong></Go>{meta(item)}</li>)}</ol></Section>;
};

export const Moodboard: BlockView = ({ p, v }) => {
  const t = useT();
  const { mode } = useRender();
  const title = str(p, "title");
  const chosen = strings(p, "images").filter(isPicture);
  const images = chosen.length || mode === "public" ? chosen : ["", "", ""];
  const colors = strings(p, "colors").map((color) => color.trim()).filter((color) => /^#[0-9a-f]{6}$/i.test(color));
  if (v === "swatches") return <Section title={title}><ul className="pf-swatches">{colors.map((color, index) => <li key={index}><i style={{ background: color }} /><span>{color}</span></li>)}</ul>{images.length > 0 && <div className="pf-photos pf-gap-top">{images.map((image, index) => <Pic key={index} src={image} alt={t("Ảnh {}", index + 1)} className="pf-r11" />)}</div>}</Section>;
  return <Section title={title}><div className="pf-collage">{images.map((image, index) => <Pic key={`i${index}`} src={image} alt={t("Ảnh {}", index + 1)} />)}{colors.map((color, index) => <i key={`c${index}`} style={{ background: color }} />)}</div></Section>;
};
