"use client";

import { useRef, useState, type CSSProperties } from "react";
import { list, period, str } from "../utils";
import { Empty, Marquee, Paragraphs, Portrait, Section, useMotion, useRender, useScrollProgress, type BlockView } from "./base";
import { useT } from "@/i18n/page";

export const Skills: BlockView = ({ p, v }) => {
  const t = useT();
  const { data: { skills, owner } } = useRender();
  const title = str(p, "title");
  if (!skills.length) return <Empty title={title} what={t("kỹ năng")} />;
  const level = (value: number | null) => Math.min(100, Math.max(0, value ?? 100));
  const groups = [...new Set(skills.map((skill) => skill.category || t("Khác")))].map((name) => ({ name, skills: skills.filter((skill) => (skill.category || t("Khác")) === name) }));

  if (v === "marquee") return <Section title={title} className="pf-bleed"><Marquee seconds={Math.max(18, skills.length * 4)} label={title}>{skills.map((skill) => <span key={skill.id} className="pf-big-word">{skill.name}</span>)}</Marquee></Section>;
  if (v === "orbit") {
    const inner = skills.slice(0, 4);
    const outer = skills.slice(4, 11);
    const ring = (items: typeof skills, className: string) => items.length > 0 && (
      <ul className={`pf-ring ${className}`}>{items.map((skill, index) => <li key={skill.id} style={{ "--a": `${(360 / items.length) * index}deg` } as CSSProperties}><span><b>{skill.name}</b></span></li>)}</ul>
    );
    return <Section title={title}><div className="pf-orbit"><Portrait src={owner.images_url} name={owner.username} className="pf-round" />{ring(inner, "")}{ring(outer, "pf-ring-out")}</div></Section>;
  }
  if (v === "chips") return <Section title={title}><ul className="pf-chips pf-chips-big">{skills.map((skill) => <li key={skill.id}>{skill.name}</li>)}</ul></Section>;
  if (v === "grouped") return <Section title={title}><div className="pf-grid">{groups.map((group) => <div key={group.name}><h3 className="pf-h3">{group.name}</h3><ul className="pf-chips">{group.skills.map((skill) => <li key={skill.id}>{skill.name}</li>)}</ul></div>)}</div></Section>;
  if (v === "grid") return <Section title={title}><ul className="pf-cells">{skills.map((skill) => <li key={skill.id}><strong>{skill.name}</strong><span>{skill.category}</span></li>)}</ul></Section>;
  if (v === "dots") return <Section title={title} narrow><ul className="pf-lines">{skills.map((skill) => { const score = Math.round(level(skill.level) / 20); return <li key={skill.id}><span>{skill.name}</span><span className="pf-dots" role="img" aria-label={t("{} trên 5", score)}>{[1, 2, 3, 4, 5].map((dot) => <i key={dot} className={dot <= score ? "on" : ""} />)}</span></li>; })}</ul></Section>;
  if (v === "list") return <Section title={title} narrow><ul className="pf-lines">{groups.map((group) => <li key={group.name} className="pf-line-group"><span>{group.name}</span><span>{group.skills.map((skill) => skill.name).join(", ")}</span></li>)}</ul></Section>;
  if (v === "cloud") return <Section title={title}><ul className="pf-cloud">{skills.map((skill) => <li key={skill.id} style={{ fontSize: `clamp(18px, ${(1.2 + (level(skill.level) / 100) ** 2 * 7.5).toFixed(2)}cqi, 110px)` }}>{skill.name}</li>)}</ul></Section>;
  return (
    <Section title={title}>
      <ul className="pf-bars">{skills.map((skill) => <li key={skill.id}><span>{skill.name}</span><span className="pf-bar" role="img" aria-label={t("{} trên 100", level(skill.level))}><i style={{ transform: `scaleX(${level(skill.level) / 100})` }} /></span></li>)}</ul>
    </Section>
  );
};

export const Experience: BlockView = ({ p, v }) => {
  const t = useT();
  const { data: { experiences } } = useRender();
  const title = str(p, "title");
  const ref = useRef<HTMLOListElement>(null);
  const moving = useMotion();
  useScrollProgress(ref, moving && v === "draw", (progress, element) => element.style.setProperty("--p", progress.toFixed(3)));
  if (!experiences.length) return <Empty title={title} what={t("kinh nghiệm")} />;

  if (v === "table") return (
    <Section title={title}><div className="pf-scroll"><table className="pf-table"><thead><tr><th>{t("Thời gian")}</th><th>{t("Vị trí")}</th><th>{t("Nơi làm")}</th></tr></thead><tbody>{experiences.map((job) => <tr key={job.id}><td>{period(t, job.start_date, job.end_date)}</td><td><strong>{job.position}</strong></td><td>{job.company_name}</td></tr>)}</tbody></table></div></Section>
  );
  if (v === "accordion") return (
    <Section title={title} narrow><div className="pf-acc">{experiences.map((job, index) => <details key={job.id} open={index === 0}><summary><span><strong>{job.position}</strong>, {job.company_name}</span></summary><p className="pf-muted">{period(t, job.start_date, job.end_date)}</p>{job.description && <Paragraphs text={job.description} />}</details>)}</div></Section>
  );
  const body = (job: (typeof experiences)[number]) => <><h3 className="pf-h3">{job.position}</h3><p className="pf-strong">{job.company_name}</p>{v !== "split" && <p className="pf-muted">{period(t, job.start_date, job.end_date)}</p>}{job.description && <Paragraphs text={job.description} />}</>;
  if (v === "cards") return <Section title={title}><ul className="pf-grid">{experiences.map((job) => <li key={job.id} className="pf-card">{body(job)}</li>)}</ul></Section>;
  if (v === "split") return <Section title={title}><ul className="pf-rows">{experiences.map((job) => <li key={job.id}><p className="pf-muted">{period(t, job.start_date, job.end_date)}</p><div>{body(job)}</div></li>)}</ul></Section>;
  return <Section title={title} narrow><ol ref={ref} className={`pf-line ${v === "draw" ? "pf-draw" : ""} ${moving ? "is-moving" : ""}`}>{experiences.map((job) => <li key={job.id}>{body(job)}</li>)}</ol></Section>;
};

export const Education: BlockView = ({ p, v }) => {
  const items = list(p);
  const title = str(p, "title");
  const body = (item: (typeof items)[number]) => <><h3 className="pf-h3">{item.name}</h3>{item.degree && <p className="pf-strong">{item.degree}</p>}{item.time && <p className="pf-muted">{item.time}</p>}{item.body && <Paragraphs text={item.body} />}</>;
  if (v === "cards") return <Section title={title}><ul className="pf-grid">{items.map((item, index) => <li key={index} className="pf-card">{body(item)}</li>)}</ul></Section>;
  if (v === "timeline") return <Section title={title} narrow><ol className="pf-line">{items.map((item, index) => <li key={index}>{body(item)}</li>)}</ol></Section>;
  if (v === "highlight") {
    const [first, ...rest] = items;
    return <Section title={title}><div className="pf-two pf-two-wide">{first && <div className="pf-panel">{body(first)}</div>}<ul className="pf-lines">{rest.map((item, index) => <li key={index}><span>{item.name}</span><span className="pf-muted">{item.time}</span></li>)}</ul></div></Section>;
  }
  return <Section title={title}><ul className="pf-rows">{items.map((item, index) => <li key={index}><p className="pf-muted">{item.time}</p><div><h3 className="pf-h3">{item.name}</h3>{item.degree && <p className="pf-strong">{item.degree}</p>}{item.body && <Paragraphs text={item.body} />}</div></li>)}</ul></Section>;
};

function FlipCard({ name, body, price }: { name: string; body: string; price: string }) {
  const t = useT();
  const [flipped, setFlipped] = useState(false);
  return (
    <button type="button" className={`pf-flip ${flipped ? "is-flipped" : ""}`} aria-pressed={flipped} onClick={() => setFlipped(!flipped)}>
      <span className="pf-flip-in">
        <span className="pf-flip-front"><b>{name}</b><small>{t("Chạm để xem thêm")}</small></span>
        <span className="pf-flip-back"><span>{body}</span>{price && <b>{price}</b>}</span>
      </span>
    </button>
  );
}

export const Services: BlockView = ({ p, v }) => {
  const items = list(p);
  const title = str(p, "title");
  if (v === "flip") return <Section title={title}><div className="pf-grid">{items.map((item, index) => <FlipCard key={index} name={item.name ?? ""} body={item.body ?? ""} price={item.price ?? ""} />)}</div></Section>;
  if (v === "accordion") return <Section title={title} narrow><div className="pf-acc">{items.map((item, index) => <details key={index}><summary><span>{item.name}</span></summary><Paragraphs text={item.body ?? ""} />{item.price && <p className="pf-strong">{item.price}</p>}</details>)}</div></Section>;
  if (v === "list") return <Section title={title} narrow><ul className="pf-prices">{items.map((item, index) => <li key={index}><div><h3 className="pf-h3">{item.name}</h3><p>{item.body}</p></div>{item.price && <strong>{item.price}</strong>}</li>)}</ul></Section>;
  return <Section title={title}><ul className={v === "columns" ? "pf-cols" : "pf-grid"}>{items.map((item, index) => <li key={index} className={v === "columns" ? "" : "pf-card"}><h3 className="pf-h3">{item.name}</h3><p>{item.body}</p>{item.price && <p className="pf-strong">{item.price}</p>}</li>)}</ul></Section>;
};
