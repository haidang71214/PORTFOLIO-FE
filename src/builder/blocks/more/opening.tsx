"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { pictureAt } from "../../picture";
import { isImageSrc, list, str } from "../../utils";
import { Action, Marquee, Paragraphs, Portrait, Pic, Section, useMotion, usePointer, useRender, useSeen, type BlockView } from "../base";
import { useT } from "@/i18n/page";
import { firstSentence, Flat, Stage, vars, type Looks } from "./kit";

// ── Ảnh bìa ───────────────────────────────────────────────────────────
interface Cover { title: string; role: string; body: string; photo: string | null; name: ReactNode; words: ReactNode; button: ReactNode }

function useCover(p: Parameters<BlockView>[0]["p"]): Cover {
  const { data: { owner } } = useRender();
  const title = str(p, "title") || owner.username;
  const role = str(p, "role") || owner.title || "";
  const body = str(p, "body") || owner.bio || "";
  return {
    title, role, body,
    photo: str(p, "image") || owner.images_url || null,
    name: <h1 className="pf-h1">{title}</h1>,
    words: <>{role && <p className="pf-role">{role}</p>}{body && <p className="pf-lede">{body}</p>}</>,
    button: <Action href={str(p, "buttonUrl")}>{str(p, "button")}</Action>,
  };
}

const Magazine: BlockView = ({ p }) => {
  const c = useCover(p);
  return <div className="pf-hero pfm-magazine">{c.name}<Pic src={c.photo} alt={c.title} /><div className="pfm-mag-a">{c.role && <p className="pf-role">{c.role}</p>}</div><div className="pfm-mag-b">{c.body && <p className="pf-lede">{c.body}</p>}{c.button}</div></div>;
};

const Window: BlockView = ({ p }) => {
  const c = useCover(p);
  return <Stage className="pf-hero pfm-window"><div className="pfm-window-view"><Pic src={c.photo} alt="" /></div><div className="pfm-window-copy">{c.name}<div>{c.words}{c.button}</div></div></Stage>;
};

const Runner: BlockView = ({ p }) => {
  const c = useCover(p);
  return (
    <div className="pf-hero pfm-runner">
      <h1 className="pf-sr">{c.title}</h1>
      <div className="pfm-runner-name" aria-hidden="true"><Marquee seconds={26}><span>{c.title}</span></Marquee></div>
      <Portrait src={c.photo} name={c.title} />
      <div className="pfm-runner-copy">{c.words}{c.button}</div>
    </div>
  );
};

const Torch: BlockView = ({ p }) => {
  const c = useCover(p);
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  usePointer(ref,
    (x, y, element) => { element.dataset.hand = ""; element.style.setProperty("--tx", `${(x + 0.5) * 100}%`); element.style.setProperty("--ty", `${(y + 0.5) * 100}%`); },
    (element) => { delete element.dataset.hand; element.style.removeProperty("--tx"); element.style.removeProperty("--ty"); });
  return <div ref={ref} className={`pf-hero pf-hero-cover pfm-torch ${moving ? "is-moving" : ""}`}><Flat src={c.photo} width={1536} /><Flat src={c.photo} width={1536} className="pfm-torch-lit" /><div className="pf-hero-copy">{c.name}{c.words}{c.button}</div></div>;
};

const Letters: BlockView = ({ p }) => {
  const c = useCover(p);
  let at = 0;
  return (
    <Stage className="pf-hero pfm-letters">
      <h1 className="pf-h1"><span className="pf-sr">{c.title}</span><span aria-hidden="true">{c.title.split(/\s+/).map((word, index) => <span key={index} className="pfm-word">{[...word.normalize("NFC")].map((char, n) => <i key={n} style={vars({ "--i": at++, "--turn": `${((at * 47) % 80) - 40}deg` })}>{char}</i>)}</span>)}</span></h1>
      <div className="pfm-letters-foot">{c.words}{c.button}</div>
    </Stage>
  );
};

const Taped: BlockView = ({ p }) => {
  const c = useCover(p);
  return <div className="pf-hero pfm-taped"><div className="pf-hero-copy">{c.name}{c.body && <p className="pf-lede">{c.body}</p>}{c.button}</div><figure><Portrait src={c.photo} name={c.title} /><figcaption>{c.role}</figcaption></figure></div>;
};

const Strips: BlockView = ({ p }) => {
  const c = useCover(p);
  return <Stage className="pf-hero pfm-strips"><div className="pfm-strips-art">{[0, 1, 2, 3, 4, 5].map((index) => <span key={index} style={vars({ "--i": index })}><Flat src={c.photo} width={1536} /></span>)}</div><div className="pf-hero-copy">{c.name}{c.words}{c.button}</div></Stage>;
};

const Postcard: BlockView = ({ p }) => {
  const c = useCover(p);
  const { data: { owner } } = useRender();
  return (
    <div className="pf-hero pfm-postcard"><div>
      <Pic src={c.photo} alt="" />
      <div className="pfm-post-back">
        <div className="pfm-post-letter">{c.body && <p className="pf-lede">{c.body}</p>}{c.button}</div>
        <div className="pfm-post-to"><span className="pfm-stamp"><Flat src={c.photo} width={480} /></span>{c.name}<p>{c.role}</p>{owner.location && <p>{owner.location}</p>}</div>
      </div>
    </div></div>
  );
};

const Sunrise: BlockView = ({ p }) => {
  const c = useCover(p);
  return <Stage className="pf-hero pfm-sunrise"><Portrait src={c.photo} name={c.title} />{c.name}<div>{c.words}{c.button}</div></Stage>;
};

const Curtain: BlockView = ({ p }) => {
  const c = useCover(p);
  return <Stage className="pf-hero pf-hero-cover pfm-curtain"><Pic src={c.photo} alt="" /><div className="pfm-drapes" aria-hidden="true"><i /><i /></div><div className="pf-hero-copy">{c.name}{c.words}{c.button}</div></Stage>;
};

const InkName: BlockView = ({ p }) => {
  const c = useCover(p);
  const moving = useMotion();
  return <div className={`pf-hero pfm-inkname ${moving ? "is-moving" : ""}`}><h1 className="pf-h1" style={isImageSrc(c.photo) ? vars({ "--ink": `url("${pictureAt(c.photo, 1536)}")` }) : undefined}>{c.title}</h1><div>{c.words}{c.button}</div></div>;
};

function Typed({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  const seen = useSeen(ref);
  const total = lines.reduce((sum, line) => sum + line.length + 6, 0);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!moving || !seen) return;
    const timer = setInterval(() => setCount((value) => { if (value >= total) clearInterval(timer); return value + 1; }), 26);
    return () => clearInterval(timer);
  }, [moving, seen, total]);
  // Chữ chưa gõ tới vẫn giữ chỗ, để khung không nhảy
  const starts = lines.map((_, index) => lines.slice(0, index).reduce((sum, line) => sum + line.length + 6, 0));
  return <div ref={ref} aria-hidden="true">{lines.map((line, index) => {
    const shown = moving ? Math.max(0, count - starts[index]) : line.length;
    return <p key={index} className={`${index % 2 ? "pfm-term-out" : "pfm-term-in"} ${moving && shown > 0 && shown < line.length + 6 ? "is-now" : ""}`}><span>{line.slice(0, shown)}</span><span style={{ visibility: "hidden" }}>{line.slice(shown)}</span></p>;
  })}</div>;
}

const Terminal: BlockView = ({ p }) => {
  const c = useCover(p);
  const lines = ["whoami", c.title, "cat role.txt", c.role, "cat about.txt", c.body].filter((line, index, all) => line && (index % 2 || all[index + 1]));
  return <div className="pf-hero pfm-terminal"><h1 className="pf-sr">{c.title}</h1><p className="pf-sr">{c.role}. {c.body}</p><div className="pfm-term"><Typed lines={lines} /></div>{c.button}</div>;
};

const Index: BlockView = ({ p }) => {
  const c = useCover(p);
  const { nav } = useRender();
  return <div className="pf-hero pfm-index"><div className="pf-hero-copy"><Portrait src={c.photo} name={c.title} />{c.name}{c.words}{c.button}</div><ul>{nav.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.label}</a></li>)}</ul></div>;
};

// ── Giới thiệu ────────────────────────────────────────────────────────
function useAbout(p: Parameters<BlockView>[0]["p"]) {
  const t = useT();
  const { data: { owner }, mode } = useRender();
  return { owner, title: str(p, "title"), photo: str(p, "image") || owner.images_url, body: str(p, "body") || owner.bio || (mode === "public" ? "" : t("Viết vài dòng về bạn ở đây.")) };
}

const Letter: BlockView = ({ p }) => {
  const { owner, title, body } = useAbout(p);
  return <Section className="pfm-letter"><div>{title && <h2 className="pf-h2">{title}</h2>}<Paragraphs text={body} /><p className="pfm-sign">{owner.username}</p></div></Section>;
};

const BigFirst: BlockView = ({ p }) => {
  const { title, body } = useAbout(p);
  const [first, rest] = firstSentence(body);
  return <Section className="pfm-bigfirst"><p className="pfm-huge">{first}</p><div>{title && <h2 className="pf-h3">{title}</h2>}{rest && <Paragraphs text={rest} />}<dl className="pf-facts">{list(p).map((item, index) => <div key={index}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl></div></Section>;
};

const Reveal: BlockView = ({ p }) => {
  const { owner, title, photo, body } = useAbout(p);
  return <Section className="pf-two pfm-reveal"><Stage className="pfm-reveal-art"><Portrait src={photo} name={owner.username} className="pf-r45" /></Stage><div>{title && <h2 className="pf-h2">{title}</h2>}<Paragraphs text={body} className="pf-lede" /></div></Section>;
};

const Underline: BlockView = ({ p }) => {
  const { title, body } = useAbout(p);
  const [first, rest] = firstSentence(body);
  return <Section title={title} narrow><Stage as="p" className="pfm-underline"><span>{first}</span></Stage>{rest && <Paragraphs text={rest} className="pf-lede" />}</Section>;
};

const Wheel: BlockView = ({ p }) => {
  const { title, body } = useAbout(p);
  const items = list(p);
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  const seen = useSeen(ref, false);
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!moving || !seen || items.length < 2) return;
    const timer = setInterval(() => setAt((value) => (value + 1) % items.length), 2600);
    return () => clearInterval(timer);
  }, [moving, seen, items.length]);
  return (
    <Section className="pf-two pf-two-wide pfm-wheel">
      <div>{title && <h2 className="pf-h2">{title}</h2>}<Paragraphs text={body} className="pf-lede" /></div>
      <div ref={ref} className={moving ? "is-moving" : ""}><dl style={vars({ "--n": items.length })}>{items.map((item, index) => {
        const far = ((index - at + items.length + Math.floor(items.length / 2)) % items.length) - Math.floor(items.length / 2);
        return <div key={index} style={vars({ "--far": far, "--abs": Math.abs(far) })}><dt>{item.label}</dt><dd>{item.value}</dd></div>;
      })}</dl></div>
    </Section>
  );
};

const Badge: BlockView = ({ p }) => {
  const { owner, title, photo, body } = useAbout(p);
  return (
    <Section className="pf-two pfm-badge-sec">
      <Stage className="pfm-hook"><div className="pfm-lanyard"><div className="pfm-badge"><Portrait src={photo} name={owner.username} /><p className="pf-h3">{owner.username}</p><p>{owner.title}</p><dl>{list(p).slice(0, 3).map((item, index) => <div key={index}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl></div></div></Stage>
      <div>{title && <h2 className="pf-h2">{title}</h2>}<Paragraphs text={body} className="pf-lede" /></div>
    </Section>
  );
};

// ── Con số ────────────────────────────────────────────────────────────
const Bubbles: BlockView = ({ p }) => <Section title={str(p, "title")}><Stage as="ul" className="pfm-bubbles">{list(p).map((item, index) => <li key={index} style={vars({ "--i": index })}><span><strong>{item.value}</strong><span>{item.label}</span></span></li>)}</Stage></Section>;

const Flap: BlockView = ({ p }) => (
  <Section title={str(p, "title")}><Stage as="ul" className="pfm-flap">{list(p).map((item, index) => (
    <li key={index}><strong><span className="pf-sr">{item.value}</span><span aria-hidden="true">{[...(item.value ?? "")].map((char, n) => <i key={n} style={vars({ "--i": index * 2 + n })}><b>{char}</b></i>)}</span></strong><span>{item.label}</span></li>
  ))}</Stage></Section>
);

const StatTicker: BlockView = ({ p }) => {
  const items = list(p);
  return <Section title={str(p, "title")} className="pf-bleed pfm-statline"><Marquee seconds={Math.max(16, items.length * 7)} label={str(p, "title") || undefined}>{items.map((item, index) => <p key={index}><strong>{item.value}</strong><span>{item.label}</span></p>)}</Marquee></Section>;
};

const Tickets: BlockView = ({ p }) => <Section title={str(p, "title")}><ul className="pfm-tickets">{list(p).map((item, index) => <li key={index}><strong>{item.value}</strong><span>{item.label}</span></li>)}</ul></Section>;

const Sentence: BlockView = ({ p }) => {
  const items = list(p);
  return <Section title={str(p, "title")}><p className="pfm-sentence">{items.map((item, index) => <span key={index}><b>{item.value}</b> {item.label}{index < items.length - 1 ? ", " : "."}</span>)}</p></Section>;
};

const Stamps: BlockView = ({ p }) => <Section title={str(p, "title")}><Stage as="ul" className="pfm-stamps">{list(p).map((item, index) => <li key={index} style={vars({ "--i": index, "--turn": `${[-7, 4, -3, 8, -5][index % 5]}deg` })}><strong>{item.value}</strong><span>{item.label}</span></li>)}</Stage></Section>;

const Cube: BlockView = ({ p }) => {
  const items = list(p);
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  const seen = useSeen(ref, false);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!moving || !seen || items.length < 2) return;
    const timer = setInterval(() => setTurn((value) => value + 1), 2800);
    return () => clearInterval(timer);
  }, [moving, seen, items.length]);
  const now = turn % Math.max(1, items.length);
  // Bốn mặt bên của hộp, mặt sắp quay tới được thay số trước
  const faces = [0, 1, 2, 3].map((face) => items[(turn + ((face - turn % 4 + 5) % 4) - 1 + items.length * 4) % items.length]);
  if (!items.length) return null;
  return (
    <Section title={str(p, "title")} className="pfm-cube-sec"><div ref={ref}>
      <div className="pfm-cube" aria-hidden="true"><div style={{ transform: `translateZ(calc(var(--s) / -2)) rotateX(${turn * 90}deg)` }}>{faces.map((item, face) => <span key={face} style={{ transform: `rotateX(${face * -90}deg) translateZ(calc(var(--s) / 2))` }}><strong>{item.value}</strong></span>)}</div></div>
      <ul className="pf-lines">{items.map((item, index) => <li key={index} className={index === now ? "is-now" : ""}><span>{item.label}</span><strong>{item.value}</strong></li>)}</ul>
    </div></Section>
  );
};

// ── Nút kêu gọi ───────────────────────────────────────────────────────
const useCall = (p: Parameters<BlockView>[0]["p"]) => ({ title: str(p, "title"), body: str(p, "body"), button: str(p, "button"), url: str(p, "buttonUrl") });

const CallTicker: BlockView = ({ p }) => {
  const c = useCall(p);
  return <Section className="pf-bleed pfm-callrun"><h2 className="pf-sr">{c.title}</h2><div aria-hidden="true"><Marquee seconds={24}><span>{c.title}</span></Marquee></div><div>{c.body && <p>{c.body}</p>}<Action href={c.url} className="pf-btn-big">{c.button}</Action></div></Section>;
};

const CallTicket: BlockView = ({ p }) => {
  const c = useCall(p);
  return <Section className="pfm-callticket"><div><div><h2 className="pf-h2">{c.title}</h2>{c.body && <p>{c.body}</p>}</div><div><Action href={c.url}>{c.button}</Action></div></div></Section>;
};

const Envelope: BlockView = ({ p }) => {
  const c = useCall(p);
  return <Section className="pfm-envelope-sec"><Stage className="pfm-envelope"><i className="pfm-env-back" /><i className="pfm-env-flap" /><div><h2 className="pf-h2">{c.title}</h2>{c.body && <p>{c.body}</p>}<Action href={c.url}>{c.button}</Action></div><i className="pfm-env-front" /></Stage></Section>;
};

const RoundSeal: BlockView = ({ p }) => {
  const c = useCall(p);
  const moving = useMotion();
  const words = `${c.button}\u00a0\u00a0\u00a0`.repeat(Math.max(2, Math.round(44 / (c.button.length + 2))));
  return (
    <Section className="pfm-seal-sec"><div><h2 className="pf-h2">{c.title}</h2>{c.body && <p className="pf-lede">{c.body}</p>}</div>
      {c.button && <div className={`pfm-seal ${moving ? "is-moving" : ""}`}><svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="pfm-seal-path" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1-152 0" /></defs><text><textPath href="#pfm-seal-path" textLength="470">{words}</textPath></text></svg><Action href={c.url}>{c.button}</Action></div>}
    </Section>
  );
};

const PathTo: BlockView = ({ p }) => {
  const c = useCall(p);
  return <Section className="pfm-pathto"><Stage><h2 className="pf-h2">{c.title}</h2><svg viewBox="0 0 600 200" aria-hidden="true"><path pathLength={1} d="M10 40C120 10 190 60 170 110S60 170 90 110 260 30 350 80 440 190 590 150" /></svg><div>{c.body && <p>{c.body}</p>}<Action href={c.url} className="pf-btn-big">{c.button}</Action></div></Stage></Section>;
};

const Chat: BlockView = ({ p }) => {
  const c = useCall(p);
  const { data: { owner } } = useRender();
  return <Section narrow className="pfm-chat"><Portrait src={owner.images_url} name={owner.username} className="pf-round" /><div><h2 className="pf-h2">{c.title}</h2>{c.body && <p>{c.body}</p>}<Action href={c.url}>{c.button}</Action></div></Section>;
};

export const OPENING: Record<string, Looks> = {
  hero: { magazine: Magazine, window: Window, runner: Runner, torch: Torch, letters: Letters, taped: Taped, strips: Strips, postcard: Postcard, sunrise: Sunrise, curtain: Curtain, inkname: InkName, terminal: Terminal, index: Index },
  intro: { letter: Letter, bigfirst: BigFirst, reveal: Reveal, underline: Underline, wheel: Wheel, badge: Badge },
  stats: { bubbles: Bubbles, flap: Flap, ticker: StatTicker, tickets: Tickets, sentence: Sentence, stamps: Stamps, cube: Cube },
  cta: { ticker: CallTicker, ticket: CallTicket, envelope: Envelope, seal: RoundSeal, path: PathTo, chat: Chat },
};
