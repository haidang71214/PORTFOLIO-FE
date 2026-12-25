"use client";

import { useEffect, useRef, useState } from "react";
import { list, str, strings } from "../utils";
import { Action, Paragraphs, Portrait, Section, Pic, useMotion, usePointer, useRender, useSeen, type BlockView } from "./base";
import { useT } from "@/i18n/page";

// ── Ảnh bìa ───────────────────────────────────────────────────────────
function Roles({ roles }: { roles: string[] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useSeen(ref, false);
  const moving = useMotion() && seen;
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!moving || roles.length < 2) return;
    const timer = setInterval(() => setIndex((value) => value + 1), 2200);
    return () => clearInterval(timer);
  }, [moving, roles.length]);
  return (
    <span ref={ref} className="pf-roles">
      <span className="pf-sr">{roles.join(", ")}</span>
      <span key={index} className={index ? "pf-role-in" : ""} aria-hidden="true">{roles[index % roles.length]}</span>
    </span>
  );
}

function Tilt({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  usePointer(ref,
    (x, y, element) => { element.style.transform = `perspective(900px) rotateX(${(-y * 14).toFixed(2)}deg) rotateY(${(x * 18).toFixed(2)}deg)`; },
    (element) => { element.style.transform = ""; });
  return <div ref={ref} className="pf-tilt">{children}</div>;
}

export const Hero: BlockView = ({ p, v }) => {
  const t = useT();
  const { data: { owner } } = useRender();
  const title = str(p, "title") || owner.username;
  const role = str(p, "role") || owner.title || "";
  const body = str(p, "body") || owner.bio || "";
  const photo = str(p, "image") || owner.images_url;
  const roles = strings(p, "roles").filter(Boolean);
  const lines = title.split(/\s+/).reduce<string[]>((all, word) => {
    const last = all[all.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= 12) all[all.length - 1] = `${last} ${word}`;
    else all.push(word);
    return all;
  }, []);

  const copy = (
    <div className="pf-hero-copy">
      <h1 className="pf-h1">
        {v === "rise"
          ? <><span className="pf-sr">{title}</span>{lines.map((line, index) => <span key={index} className="pf-rise" aria-hidden="true"><span style={{ animationDelay: `${index * 90}ms` }}>{line}</span></span>)}</>
          : title}
      </h1>
      {v === "roles" ? <p className="pf-role"><Roles roles={roles.length ? roles : [role || t("Nghề của bạn")]} /></p> : role && <p className="pf-role">{role}</p>}
      {body && <p className="pf-lede">{body}</p>}
      <Action href={str(p, "buttonUrl")}>{str(p, "button")}</Action>
    </div>
  );

  if (v === "cover") return <div className="pf-hero pf-hero-cover"><Pic src={photo} alt="" />{copy}</div>;
  if (v === "center") return <div className="pf-hero pf-hero-center">{copy}<Portrait src={photo} name={title} /></div>;
  if (v === "roles") return <div className="pf-hero pf-hero-roles"><Portrait src={photo} name={title} className="pf-round" />{copy}</div>;
  if (v === "left" || v === "rise") return <div className={`pf-hero pf-hero-${v}`}>{copy}</div>;
  if (v === "shapes") return (
    <div className="pf-hero pf-hero-shapes">
      <div className="pf-shapes" aria-hidden="true"><i /><i /><i /><i /></div>
      {copy}
    </div>
  );
  if (v === "card") return <div className="pf-hero pf-hero-card"><div><Portrait src={photo} name={title} />{copy}</div></div>;
  const picture = <Portrait src={photo} name={title} />;
  return (
    <div className={`pf-hero pf-hero-${v}`}>
      {copy}
      {v === "tilt" ? <Tilt>{picture}</Tilt> : picture}
    </div>
  );
};

// ── Giới thiệu ────────────────────────────────────────────────────────
export const Intro: BlockView = ({ p, v }) => {
  const t = useT();
  const { data: { owner }, mode } = useRender();
  const title = str(p, "title");
  const body = str(p, "body") || owner.bio || (mode === "public" ? "" : t("Viết vài dòng về bạn ở đây."));
  if (v === "photo") return (
    <Section className="pf-two">
      <Portrait src={str(p, "image") || owner.images_url} name={owner.username} className="pf-r45" />
      <div>{title && <h2 className="pf-h2">{title}</h2>}<Paragraphs text={body} className="pf-lede" /></div>
    </Section>
  );
  if (v === "columns") return <Section title={title}><Paragraphs text={body} className="pf-columns" /></Section>;
  if (v === "facts") return (
    <Section className="pf-two pf-two-wide">
      <div>{title && <h2 className="pf-h2">{title}</h2>}<Paragraphs text={body} /></div>
      <dl className="pf-facts">{list(p).map((item, index) => <div key={index}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
    </Section>
  );
  return <Section title={title} narrow><Paragraphs text={body} className="pf-lede" /></Section>;
};

// ── Con số ────────────────────────────────────────────────────────────
function RollingNumber({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const moving = useMotion();
  const seen = useSeen(ref);
  return (
    <span ref={ref} className="pf-roll">
      <span className="pf-sr">{value}</span>
      <span aria-hidden="true">
        {[...value].map((char, index) => /\d/.test(char) && moving
          ? <span key={index} className="pf-digit"><span style={{ transform: `translateY(${seen ? -Number(char) * 10 : 0}%)`, transitionDelay: `${index * 80}ms` }}>{[..."0123456789"].map((digit) => <i key={digit}>{digit}</i>)}</span></span>
          : <span key={index}>{char}</span>)}
      </span>
    </span>
  );
}

export const Stats: BlockView = ({ p, v }) => {
  const items = list(p);
  const [first, ...rest] = items;
  if (!first) return null;
  if (v === "big") return (
    <Section title={str(p, "title")} className="pf-stats-big">
      <div className="pf-two pf-two-wide">
        <p><strong>{first.value}</strong><span>{first.label}</span></p>
        <dl className="pf-facts">{rest.map((item, index) => <div key={index}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
      </div>
    </Section>
  );
  if (v === "ledger") return (
    <Section title={str(p, "title")} narrow>
      <dl className="pf-ledger">{items.map((item, index) => <div key={index}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
    </Section>
  );
  return (
    <Section title={str(p, "title")}>
      <ul className={`pf-stats ${v === "cards" ? "pf-stats-cards" : "pf-stats-row"}`}>
        {items.map((item, index) => <li key={index}><strong>{v === "roll" ? <RollingNumber value={item.value ?? ""} /> : item.value}</strong><span>{item.label}</span></li>)}
      </ul>
    </Section>
  );
};

// ── Nút kêu gọi ───────────────────────────────────────────────────────
export const Cta: BlockView = ({ p, v }) => (
  <Section className={`pf-cta pf-cta-${v}`}>
    <div>
      <div><h2 className="pf-h2">{str(p, "title")}</h2>{v !== "inline" && str(p, "body") && <p>{str(p, "body")}</p>}</div>
      <Action href={str(p, "buttonUrl")}>{str(p, "button")}</Action>
    </div>
  </Section>
);
