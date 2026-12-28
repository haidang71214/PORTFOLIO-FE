"use client";

import { useRef, type CSSProperties } from "react";
import { list, safeHref, str, strings } from "../utils";
import { Action, Go, Marquee, Paragraphs, Section, useMotion, usePointer, useRender, useScrollProgress, useSeen, type BlockView } from "./base";
import { useT } from "@/i18n/page";

function LightText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const moving = useMotion();
  const words = text.split(/\s+/).filter(Boolean);
  useScrollProgress(ref, moving, (progress, element) => {
    const lit = progress * 1.15 * words.length;
    element.querySelectorAll("span").forEach((word, index) => { word.style.opacity = String(Math.min(1, Math.max(0.22, lit - index))); });
  });
  return <p ref={ref} className="pf-light">{moving ? words.map((word, index) => <span key={index}>{word} </span>) : text}</p>;
}

export const Text: BlockView = ({ p, v }) => {
  const title = str(p, "title");
  const body = str(p, "body");
  if (v === "light") return <Section title={title} narrow><LightText text={body} /></Section>;
  if (v === "two") return <Section title={title}><Paragraphs text={body} className="pf-columns" /></Section>;
  if (v === "aside") return <Section className="pf-two pf-side-title">{title && <h2 className="pf-h2">{title}</h2>}<Paragraphs text={body} /></Section>;
  return <Section title={title} narrow><Paragraphs text={body} className={v === "lead" ? "pf-first-big" : ""} /></Section>;
};

export const Quote: BlockView = ({ p, v }) => {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeen(ref);
  const moving = useMotion();
  const quote = str(p, "quote");
  return (
    <Section narrow={v !== "card"}>
      <figure ref={ref} className={`pf-quote pf-quote-${v}`}>
        <blockquote>{v === "words" && moving
          ? <><span className="pf-sr">{quote}</span><span aria-hidden="true">{quote.split(/\s+/).map((word, index) => <span key={index} className={`pf-word ${seen ? "on" : ""}`} style={{ transitionDelay: `${index * 60}ms` }}>{word}&nbsp;</span>)}</span></>
          : quote}</blockquote>
        {str(p, "name") && <figcaption>{str(p, "name")}</figcaption>}
      </figure>
    </Section>
  );
};

export const Faq: BlockView = ({ p, v }) => {
  const items = list(p);
  const title = str(p, "title");
  if (v === "accordion") return <Section title={title} narrow><div className="pf-acc">{items.map((item, index) => <details key={index}><summary><span>{item.q}</span></summary><Paragraphs text={item.a ?? ""} /></details>)}</div></Section>;
  return <Section title={title} narrow={v === "list"}><dl className={v === "columns" ? "pf-two" : "pf-qa"}>{items.map((item, index) => <div key={index}><dt className="pf-h3">{item.q}</dt><dd>{item.a}</dd></div>)}</dl></Section>;
};

export const cells = (row: string) => row.split("|").map((cell) => cell.trim());

export const Table: BlockView = ({ p, v }) => {
  const head = str(p, "head");
  return (
    <Section title={str(p, "title")}>
      <div className="pf-scroll"><table className={`pf-table ${v === "striped" ? "pf-striped" : ""}`}>
        {head && <thead><tr>{cells(head).map((cell, index) => <th key={index}>{cell}</th>)}</tr></thead>}
        <tbody>{strings(p, "rows").filter(Boolean).map((row, index) => <tr key={index}>{cells(row).map((cell, position) => <td key={position}>{cell}</td>)}</tr>)}</tbody>
      </table></div>
    </Section>
  );
};

// ── Liên hệ ───────────────────────────────────────────────────────────
function Magnet({ href, children }: { href: string; children: string }) {
  const area = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLSpanElement>(null);
  usePointer(area,
    (x, y) => { if (button.current) button.current.style.transform = `translate(${x * 60}px, ${y * 40}px)`; },
    () => { if (button.current) button.current.style.transform = ""; });
  return <div ref={area} className="pf-magnet"><span ref={button}><Action href={href} className="pf-btn-big">{children}</Action></span></div>;
}

export function useContact(p: Parameters<BlockView>[0]["p"]) {
  const t = useT();
  const { data: { owner } } = useRender();
  const title = str(p, "title");
  const body = str(p, "body");
  const email = str(p, "email") || owner.email;
  const phone = str(p, "phone");
  const place = str(p, "place") || owner.location || "";
  const rows = [["Email", email, `mailto:${email}`], [t("Điện thoại"), phone, `tel:${phone.replace(/[^\d+]/g, "")}`], [t("Địa điểm"), place, ""]].filter(([, value]) => value);
  return { owner, title, body, email, phone, place, rows };
}

export const Contact: BlockView = ({ p, v }) => {
  const { owner, title, body, email, phone, place, rows } = useContact(p);
  const lines = <dl className="pf-facts">{rows.map(([label, value, href]) => <div key={label}><dt>{label}</dt><dd><Go href={href}>{value}</Go></dd></div>)}</dl>;
  const heading = title && <h2 className="pf-h2">{title}</h2>;
  if (v === "magnet") return <Section className="pf-center">{heading}{body && <p className="pf-lede">{body}</p>}<Magnet href={`mailto:${email}`}>{email}</Magnet></Section>;
  if (v === "center") return <Section className="pf-center">{heading}{body && <p className="pf-lede">{body}</p>}<Action href={`mailto:${email}`}>{email}</Action><p className="pf-muted">{[phone, place].filter(Boolean).join(", ")}</p></Section>;
  if (v === "card") return <Section><div className="pf-namecard"><div><strong>{owner.username}</strong><span>{owner.title}</span></div>{lines}</div></Section>;
  if (v === "lines") return <Section title={title}><ul className="pf-bigrows">{rows.map(([label, value, href]) => <li key={label} style={{ "--n": value.length } as CSSProperties}><span>{label}</span><Go href={href}>{value}</Go></li>)}</ul></Section>;
  return <Section className="pf-two"><div>{heading}{body && <p className="pf-lede">{body}</p>}</div>{lines}</Section>;
};

const BRANDS: Record<string, string> = {
  GitHub: "M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z",
  LinkedIn: "M20.4 0H3.6A3.6 3.6 0 0 0 0 3.6v16.8A3.6 3.6 0 0 0 3.6 24h16.8a3.6 3.6 0 0 0 3.6-3.6V3.6A3.6 3.6 0 0 0 20.4 0ZM7.2 20.2H3.7V9h3.5v11.2ZM5.4 7.5a2 2 0 1 1 0-4.1 2 2 0 0 1 0 4.1Zm14.9 12.7h-3.5v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.5H9.3V9h3.4v1.5c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.2 2.3 4.2 5.4v6.1Z",
};
const GLOBE = "M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm7.7 7h-3.2a17 17 0 0 0-1.5-4 9 9 0 0 1 4.7 4ZM12 3.1c.8 1.1 1.6 2.8 2.1 4.9H9.9c.5-2.1 1.3-3.8 2.1-4.9ZM3.2 14a9 9 0 0 1 0-4h3.9a25 25 0 0 0 0 4H3.2Zm1.1 2h3.2c.4 1.5.9 2.9 1.5 4a9 9 0 0 1-4.7-4Zm3.2-8H4.3A9 9 0 0 1 9 4a17 17 0 0 0-1.5 4ZM12 20.9c-.8-1.1-1.6-2.8-2.1-4.9h4.2c-.5 2.1-1.3 3.8-2.1 4.9Zm2.5-6.9h-5a22 22 0 0 1 0-4h5a22 22 0 0 1 0 4Zm.5 6c.6-1.1 1.1-2.5 1.5-4h3.2a9 9 0 0 1-4.7 4Zm1.9-6a25 25 0 0 0 0-4h3.9a9 9 0 0 1 0 4h-3.9Z";

export const Brand = ({ name }: { name?: string }) => <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d={BRANDS[name ?? ""] ?? GLOBE} /></svg>;

export function useLinks(p: Parameters<BlockView>[0]["p"]) {
  const { data: { owner } } = useRender();
  return [{ name: "GitHub", url: owner.github ?? "" }, { name: "LinkedIn", url: owner.linkedin ?? "" }, { name: "Website", url: owner.website ?? "" }, ...list(p)].filter((item) => item.name && safeHref(item.url));
}

export function NoLinks({ title }: { title: string }) {
  const t = useT();
  const { mode } = useRender();
  return mode === "public" ? null : <Section title={title}><p className="pf-empty">{t("Thêm link GitHub, LinkedIn trong hồ sơ hoặc điền link khác ở bảng bên phải.")}</p></Section>;
}

export const Social: BlockView = ({ p, v }) => {
  const title = str(p, "title");
  const links = useLinks(p);
  if (!links.length) return <NoLinks title={title} />;
  if (v === "icons") return <Section title={title} className="pf-center"><ul className="pf-icons">{links.map((item, index) => <li key={index}><Go href={item.url} label={item.name}><Brand name={item.name} /></Go></li>)}</ul></Section>;
  if (v === "buttons") return <Section title={title}><ul className="pf-btnrow">{links.map((item, index) => <li key={index}><Go href={item.url} className="pf-btn pf-btn-soft">{item.name}</Go></li>)}</ul></Section>;
  if (v === "roll") return <Section title={title}><ul className="pf-rolllinks">{links.map((item, index) => <li key={index}><Go href={item.url} label={item.name}><span aria-hidden="true"><b>{item.name}</b><b>{item.name}</b></span></Go></li>)}</ul></Section>;
  return <Section title={title} narrow><ul className="pf-lines">{links.map((item, index) => <li key={index}><span>{item.name}</span><Go href={item.url}>{(item.url ?? "").replace(/^https?:\/\/(www\.)?/, "")}</Go></li>)}</ul></Section>;
};

export const Cv: BlockView = ({ p, v }) => {
  const { mode } = useRender();
  if (mode === "public" && !safeHref(str(p, "url"))) return null;
  return v === "bar"
    ? <Section><div className="pf-cvbar"><h2 className="pf-h3">{str(p, "title")}</h2><Action href={str(p, "url")}>{str(p, "button")}</Action></div></Section>
    : <Section className="pf-center"><h2 className="pf-h2">{str(p, "title")}</h2><Action href={str(p, "url")} className="pf-btn-big">{str(p, "button")}</Action></Section>;
};

// ── Bố cục ────────────────────────────────────────────────────────────
export const Divider: BlockView = ({ p, v }) => {
  const title = str(p, "title");
  if (v === "space") return <div className="pf-space" aria-hidden="true" />;
  if (v === "dots") return <div className="pf-divdots" aria-hidden="true"><i /><i /><i /></div>;
  if (v === "label") return <div className="pf-sec pf-divlabel"><span>{title}</span></div>;
  if (v === "ticker") return <div className="pf-band"><Marquee seconds={Math.max(14, title.length / 2)} label={title}>{[0, 1, 2].map((index) => <span key={index} aria-hidden={index > 0}>{title}</span>)}</Marquee></div>;
  if (v === "wave") return <div className="pf-wave" aria-hidden="true">{[0, 1].map((layer) => <svg key={layer} viewBox="0 0 2400 120" preserveAspectRatio="none"><path d="M0 60C150 10 250 10 400 60S650 110 800 60 1050 10 1200 60 1450 110 1600 60 1850 10 2000 60 2250 110 2400 60V120H0Z" /></svg>)}</div>;
  return <div className="pf-sec pf-divline"><hr /></div>;
};

export const Menu: BlockView = ({ p, v }) => {
  const t = useT();
  const { nav, data } = useRender();
  const name = str(p, "title") || data.owner.username;
  return <nav className={`pf-menu pf-menu-${v}`} aria-label={t("Các phần trong trang")}><strong>{name}</strong><ul>{nav.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.label}</a></li>)}</ul></nav>;
};

export const Footer: BlockView = ({ p, v }) => {
  const { nav, data: { owner } } = useRender();
  const words = str(p, "title");
  if (v === "big") return <footer className="pf-footer pf-footer-big"><p>{words}</p><strong>{owner.username}</strong></footer>;
  if (v === "columns") return <footer className="pf-footer pf-footer-cols"><div><strong>{owner.username}</strong><p>{words}</p></div><ul>{nav.slice(0, 6).map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.label}</a></li>)}</ul><ul><li><Go href={`mailto:${owner.email}`}>{owner.email}</Go></li>{owner.location && <li>{owner.location}</li>}</ul></footer>;
  return <footer className="pf-footer"><p>{words}</p><p>{owner.username}</p></footer>;
};
