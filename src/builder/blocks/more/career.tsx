"use client";

import { useRef, useState, type ReactNode } from "react";
import type { PortfolioData } from "../../types";
import { list, period, str } from "../../utils";
import { Empty, Marquee, Paragraphs, Section, useMotion, useRender, useScrollProgress, type BlockView } from "../base";
import { useT } from "@/i18n/page";
import { Stage, vars, type Looks } from "./kit";

type Skill = PortfolioData["skills"][number];
type Job = PortfolioData["experiences"][number];
type Props = Parameters<BlockView>[0]["p"];

const level = (skill: Skill) => Math.min(100, Math.max(0, skill.level ?? 100));

// ── Kỹ năng ───────────────────────────────────────────────────────────
/** Hồ sơ chưa có kỹ năng thì nhắc, có rồi thì vẽ theo mẫu */
const withSkills = (View: (props: { skills: Skill[]; title: string }) => ReactNode): BlockView => function SkillLook({ p }) {
  const t = useT();
  const { data: { skills } } = useRender();
  const title = str(p, "title");
  return skills.length ? <View skills={skills} title={title} /> : <Empty title={title} what={t("kỹ năng")} />;
};

const Pile = withSkills(({ skills, title }) => <Section title={title}><Stage as="ul" className="pfm-pile">{skills.map((skill, index) => <li key={skill.id} style={vars({ "--i": index, "--turn": `${[-5, 3, -2, 7, -8, 4][index % 6]}deg` })}>{skill.name}</li>)}</Stage></Section>);

const Radar = withSkills(({ skills, title }) => {
  const shown = skills.slice(0, 9);
  if (shown.length < 3) return <Section title={title}><ul className="pf-chips pf-chips-big">{shown.map((skill) => <li key={skill.id}>{skill.name}</li>)}</ul></Section>;
  const at = (index: number, far: number) => { const angle = (index / shown.length) * Math.PI * 2 - Math.PI / 2; return [200 + Math.cos(angle) * far, 200 + Math.sin(angle) * far]; };
  const ring = (far: number | ((index: number) => number)) => shown.map((_, index) => at(index, typeof far === "number" ? far : far(index)).map((value) => value.toFixed(1)).join(",")).join(" ");
  return (
    <Section title={title}><Stage className="pfm-radar">
      <svg viewBox="0 0 400 400" aria-hidden="true">
        {[45, 90, 135, 180].map((far) => <polygon key={far} points={ring(far)} />)}
        {shown.map((skill, index) => { const [x, y] = at(index, 180); return <line key={skill.id} x1="200" y1="200" x2={x} y2={y} />; })}
        <g><polygon points={ring((index) => level(shown[index]) * 1.8)} />{shown.map((skill, index) => { const [cx, cy] = at(index, level(skill) * 1.8); return <circle key={skill.id} cx={cx} cy={cy} r="6" />; })}</g>
      </svg>
      <ul>{shown.map((skill, index) => { const [x, y] = at(index, 222); return <li key={skill.id} style={{ left: `${x / 4}%`, top: `${y / 4}%` }}>{skill.name}</li>; })}</ul>
    </Stage></Section>
  );
});

const Knobs = withSkills(({ skills, title }) => {
  const t = useT();
  return <Section title={title}><Stage as="ul" className="pfm-knobs">{skills.map((skill, index) => <li key={skill.id} style={vars({ "--i": index, "--turn": `${level(skill) * 2.7 - 135}deg`, "--fill": `${level(skill) * 2.7}deg` })}><span role="img" aria-label={t("{} trên 100", level(skill))}><i /></span><b>{skill.name}</b></li>)}</Stage></Section>;
});

const Stars = withSkills(({ skills, title }) => {
  // Vị trí cố định theo thứ tự, để cùng một hồ sơ luôn ra cùng một chòm sao
  const dots = skills.slice(0, 12).map((skill, index, all) => ({ skill, x: all.length < 2 ? 50 : 9 + (index / (all.length - 1)) * 78, y: [30, 66, 18, 74, 42, 84, 24, 60][index % 8], size: 7 + level(skill) / 9 }));
  return (
    <Section className="pf-bleed pfm-stars" title={title}><Stage>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d={`M${dots.map((dot) => `${dot.x} ${dot.y}`).join("L")}`} /></svg>
      <ul>{dots.map((dot, index) => <li key={dot.skill.id} style={vars({ "--x": `${dot.x}%`, "--y": `${dot.y}%`, "--size": `${dot.size}px`, "--i": index })}><i /><span>{dot.skill.name}</span></li>)}</ul>
    </Stage></Section>
  );
});

const Keys = withSkills(({ skills, title }) => <Section title={title}><Stage as="ul" className="pfm-keys">{skills.map((skill, index) => <li key={skill.id} style={vars({ "--i": index })}><span>{skill.name}</span></li>)}</Stage></Section>);

const Books = withSkills(({ skills, title }) => <Section title={title}><ul className="pfm-books">{skills.map((skill, index) => <li key={skill.id} style={vars({ "--tall": level(skill) / 100, "--tone": `${[100, 70, 45, 86, 28][index % 5]}%` })} data-light={index % 5 === 2 || index % 5 === 4 ? "" : undefined}><span>{skill.name}</span></li>)}</ul></Section>);

const Equalizer = withSkills(({ skills, title }) => <Section title={title}><Stage as="ul" className="pfm-eq">{skills.slice(0, 10).map((skill, index) => <li key={skill.id} style={vars({ "--h": level(skill) / 100, "--i": index })}><span aria-hidden="true"><i /></span><b>{skill.name}</b></li>)}</Stage></Section>);

const Patches = withSkills(({ skills, title }) => <Section title={title}><ul className="pfm-patches">{skills.map((skill) => <li key={skill.id}><span><b>{skill.name}</b>{skill.category && <small>{skill.category}</small>}</span></li>)}</ul></Section>);

// ── Kinh nghiệm ───────────────────────────────────────────────────────
const withJobs = (View: (props: { jobs: Job[]; title: string; when: (job: Job) => string }) => ReactNode): BlockView => function JobLook({ p }) {
  const t = useT();
  const { data: { experiences } } = useRender();
  const title = str(p, "title");
  return experiences.length ? <View jobs={experiences} title={title} when={(job) => period(t, job.start_date, job.end_date)} /> : <Empty title={title} what={t("kinh nghiệm")} />;
};
const yearOf = (job: Job) => String(job.start_date ?? "").slice(0, 4);
const JobText = ({ job, when }: { job: Job; when?: string }) => <><h3 className="pf-h3">{job.position}</h3><p className="pf-strong">{job.company_name}</p>{when && <p className="pf-muted">{when}</p>}{job.description && <Paragraphs text={job.description} />}</>;

// Việc mới nhất ở bậc cao nhất nên đảo lại thứ tự
const Stairs = withJobs(({ jobs, title, when }) => <Section title={title}><Stage as="ol" className="pfm-stairs">{jobs.slice(0, 5).reverse().map((job, index) => <li key={job.id} style={vars({ "--i": index })}><JobText job={job} when={when(job)} /></li>)}</Stage></Section>);

const Train = withJobs(({ jobs, title, when }) => {
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  const update = (element: HTMLDivElement) => element.style.setProperty("--p", String(element.scrollLeft / Math.max(1, element.scrollWidth - element.clientWidth)));
  return <Section title={title} className="pf-bleed"><div ref={ref} className={`pfm-train ${moving ? "is-moving" : ""}`} tabIndex={0} role="group" aria-label={title} onScroll={(event) => update(event.currentTarget)}><ol style={vars({ "--n": jobs.length })}>{jobs.map((job) => <li key={job.id}><JobText job={job} when={when(job)} /></li>)}</ol></div></Section>;
});

const Chapters = withJobs(({ jobs, title, when }) => <Section title={title}><ol className="pfm-chapters">{jobs.map((job) => <li key={job.id}><p>{when(job)}</p><h3>{job.position}</h3><div><p className="pf-strong">{job.company_name}</p>{job.description && <Paragraphs text={job.description} />}</div></li>)}</ol></Section>);

const Zigzag = withJobs(({ jobs, title, when }) => <Section title={title}><ol className="pfm-zigzag">{jobs.map((job) => <li key={job.id}><Stage><JobText job={job} when={when(job)} /></Stage></li>)}</ol></Section>);

const Folders = withJobs(({ jobs, title, when }) => {
  const [open, setOpen] = useState(0);
  return (
    <Section title={title}><ul className="pfm-folders">{jobs.map((job, index) => (
      <li key={job.id} className={index === open ? "is-open" : ""} style={vars({ "--i": index, "--tone": `${[100, 72, 52, 86][index % 4]}%` })}>
        <button type="button" aria-expanded={index === open} onClick={() => setOpen(index === open ? -1 : index)}><b>{job.company_name}</b><span>{when(job)}</span></button>
        <div inert={index !== open}><div><h3 className="pf-h3">{job.position}</h3>{job.description && <Paragraphs text={job.description} />}</div></div>
      </li>
    ))}</ul></Section>
  );
});

const Years = withJobs(({ jobs, title, when }) => {
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  const [now, setNow] = useState(0);
  useScrollProgress(ref, moving, (progress) => setNow(Math.min(jobs.length - 1, Math.floor(progress * jobs.length))));
  return (
    <Section title={title}><div ref={ref} className={`pfm-years ${moving ? "is-moving" : ""}`}>
      <div aria-hidden="true"><p><span style={{ transform: `translateY(${(-100 * now) / jobs.length}%)` }}>{jobs.map((job) => <b key={job.id}>{yearOf(job)}</b>)}</span></p></div>
      <ol>{jobs.map((job, index) => <li key={job.id} className={index === now ? "is-now" : ""}><b className="pfm-year-own" aria-hidden="true">{yearOf(job)}</b><JobText job={job} when={when(job)} /></li>)}</ol>
    </div></Section>
  );
});

const Receipt = withJobs(({ jobs, title, when }) => {
  const { data: { owner } } = useRender();
  return <Section className="pfm-receipt"><Stage><i aria-hidden="true" /><div><div className="pfm-paper"><h2 className="pf-h3">{title || owner.username}</h2><ul>{jobs.map((job) => <li key={job.id}><p><b>{job.position}</b></p><p><span>{job.company_name}</span><span>{when(job)}</span></p>{job.description && <p>{job.description}</p>}</li>)}</ul><p className="pfm-paper-end">{owner.username}</p></div></div></Stage></Section>;
});

const Now = withJobs(({ jobs: [first, ...rest], title, when }) => (
  <Section title={title}><div className="pfm-now"><div className="pf-panel"><p>{when(first)}</p><h3>{first.position}</h3><p className="pf-strong">{first.company_name}</p>{first.description && <Paragraphs text={first.description} />}</div>{rest.length > 0 && <ul className="pf-lines">{rest.map((job) => <li key={job.id}><span><b>{job.position}</b><small>{job.company_name}</small></span><span className="pf-muted">{when(job)}</span></li>)}</ul>}</div></Section>
));

// ── Học vấn ───────────────────────────────────────────────────────────
const schools = (p: Props) => ({ title: str(p, "title"), items: list(p) });

const Diploma: BlockView = ({ p }) => {
  const { title, items } = schools(p);
  return <Section title={title}><ul className="pfm-diploma">{items.map((item, index) => <li key={index}><div><h3>{item.name}</h3><p>{item.degree}</p>{item.body && <Paragraphs text={item.body} />}<p className="pf-muted">{item.time}</p><i aria-hidden="true" /></div></li>)}</ul></Section>;
};

const Notebook: BlockView = ({ p }) => {
  const { title, items } = schools(p);
  return <Section className="pfm-notebook"><div>{title && <h2 className="pf-h2">{title}</h2>}<ul>{items.map((item, index) => <li key={index}><p><b>{item.name}</b></p><p>{[item.degree, item.time].filter(Boolean).join(", ")}</p>{item.body && <p>{item.body}</p>}</li>)}</ul></div></Section>;
};

const SchoolPile: BlockView = ({ p }) => {
  const { title, items } = schools(p);
  return <Section title={title}><Stage as="ul" className="pfm-schoolpile">{items.map((item, index) => <li key={index} style={vars({ "--i": items.length - 1 - index, "--off": `${[0, 5, -3, 3][index % 4]}%`, "--tone": `${[100, 70, 85, 55][index % 4]}%` })}><b>{item.name}</b><span>{item.degree}</span><span>{item.time}</span></li>)}</Stage>{items.some((item) => item.body) && <div className="pfm-schoolnotes">{items.map((item, index) => item.body && <p key={index}><b>{item.name}.</b> {item.body}</p>)}</div>}</Section>;
};

const Board: BlockView = ({ p }) => {
  const { title, items } = schools(p);
  return <Section><Stage className="pfm-board">{title && <h2 className="pf-h2"><span>{title}</span></h2>}<ul>{items.map((item, index) => <li key={index} style={vars({ "--i": index })}><p><span><b>{item.name}</b></span></p>{(item.degree || item.time) && <p><span>{[item.degree, item.time].filter(Boolean).join(", ")}</span></p>}{item.body && <p><span>{item.body}</span></p>}</li>)}</ul></Stage></Section>;
};

const SchoolTable: BlockView = ({ p }) => {
  const { title, items } = schools(p);
  return <Section title={title}><div className="pfm-schooltable">{items.map((item, index) => <div key={index}><p>{item.time}</p><h3>{item.name}</h3><p>{item.degree}</p></div>)}</div></Section>;
};

const Route: BlockView = ({ p }) => {
  const { title, items } = schools(p);
  const ref = useRef<HTMLDivElement>(null);
  const moving = useMotion();
  useScrollProgress(ref, moving, (progress, element) => element.style.setProperty("--p", progress.toFixed(3)));
  // Mỗi trường một khúc quanh 200 đơn vị, hai khúc nối nhau cùng hướng nên không gãy góc
  const path = items.map((_, index) => { const y = index * 200; const x = index % 2 ? 150 : -50; return `C${x} ${y + 65} ${x} ${y + 135} 50 ${y + 200}`; }).join("");
  return <Section title={title}><div ref={ref} className={`pfm-route ${moving ? "is-moving" : ""}`}><svg viewBox={`0 0 100 ${items.length * 200}`} preserveAspectRatio="none" aria-hidden="true"><path d={`M50 0${path}`} /><path className="pfm-route-go" pathLength={1} d={`M50 0${path}`} /></svg><ol>{items.map((item, index) => <li key={index}><h3 className="pf-h3">{item.name}</h3><p className="pf-strong">{item.degree}</p><p className="pf-muted">{item.time}</p>{item.body && <Paragraphs text={item.body} />}</li>)}</ol></div></Section>;
};

// ── Dịch vụ ───────────────────────────────────────────────────────────
const CarteMenu: BlockView = ({ p }) => {
  const { data: { owner } } = useRender();
  return <Section className="pfm-carte"><div><p className="pfm-carte-by">{owner.username}</p><h2 className="pf-h2">{str(p, "title")}</h2><ul>{list(p).map((item, index) => <li key={index}><p><b>{item.name}</b><i aria-hidden="true" />{item.price && <b>{item.price}</b>}</p><p>{item.body}</p></li>)}</ul></div></Section>;
};

const Sweep: BlockView = ({ p }) => <Section title={str(p, "title")} className="pf-bleed"><ul className="pfm-sweep">{list(p).map((item, index) => <li key={index} tabIndex={0}><h3>{item.name}</h3><p>{item.body}</p>{item.price && <b>{item.price}</b>}</li>)}</ul></Section>;

const ServiceTabs: BlockView = ({ p }) => {
  const items = list(p);
  const [at, setAt] = useState(0);
  const now = items[Math.min(at, items.length - 1)];
  if (!now) return null;
  return <Section title={str(p, "title")}><div className="pfm-tabs"><ul>{items.map((item, index) => <li key={index}><button type="button" aria-pressed={item === now} onClick={() => setAt(index)}>{item.name}</button></li>)}</ul><div className="pf-panel" key={at}><h3>{now.name}</h3><Paragraphs text={now.body ?? ""} />{now.price && <p className="pfm-tabs-price">{now.price}</p>}</div></div></Section>;
};

const PriceTags: BlockView = ({ p }) => <Section title={str(p, "title")}><Stage as="ul" className="pfm-tags">{list(p).map((item, index) => <li key={index} style={vars({ "--i": index })}><div><h3 className="pf-h3">{item.name}</h3><p>{item.body}</p>{item.price && <b>{item.price}</b>}</div></li>)}</Stage></Section>;

const Belt: BlockView = ({ p }) => {
  const items = list(p);
  return <Section title={str(p, "title")} className="pf-bleed pfm-belt"><Marquee seconds={Math.max(24, items.length * 9)} label={str(p, "title") || undefined}>{items.map((item, index) => <article key={index}><h3 className="pf-h3">{item.name}</h3><p>{item.body}</p>{item.price && <b>{item.price}</b>}</article>)}</Marquee><div className="pfm-belt-road" aria-hidden="true" /></Section>;
};

const Doors: BlockView = ({ p }) => {
  const [open, setOpen] = useState<number[]>([]);
  return <Section title={str(p, "title")}><ul className="pfm-doors">{list(p).map((item, index) => <li key={index} className={open.includes(index) ? "is-open" : ""}><div><p>{item.body}</p>{item.price && <b>{item.price}</b>}</div><button type="button" aria-expanded={open.includes(index)} onClick={() => setOpen(open.includes(index) ? open.filter((other) => other !== index) : [...open, index])}><span>{item.name}</span><i aria-hidden="true" /></button></li>)}</ul></Section>;
};

const Bento: BlockView = ({ p }) => <Section title={str(p, "title")}><ul className="pfm-bento">{list(p).map((item, index) => <li key={index}><h3>{item.name}</h3><p>{item.body}</p>{item.price && <b>{item.price}</b>}</li>)}</ul></Section>;

const Fan: BlockView = ({ p }) => {
  const items = list(p);
  return <Section title={str(p, "title")}><Stage as="ul" className="pfm-fan">{items.map((item, index) => <li key={index} style={vars({ "--k": index - (items.length - 1) / 2, "--i": index })}><h3 className="pf-h3">{item.name}</h3><p>{item.body}</p>{item.price && <b>{item.price}</b>}</li>)}</Stage></Section>;
};

export const CAREER: Record<string, Looks> = {
  skills: { pile: Pile, radar: Radar, knobs: Knobs, stars: Stars, keys: Keys, books: Books, equalizer: Equalizer, patches: Patches },
  experience: { stairs: Stairs, train: Train, chapters: Chapters, zigzag: Zigzag, folders: Folders, years: Years, receipt: Receipt, now: Now },
  education: { diploma: Diploma, notebook: Notebook, pile: SchoolPile, board: Board, table: SchoolTable, route: Route },
  services: { menu: CarteMenu, sweep: Sweep, tabs: ServiceTabs, tags: PriceTags, belt: Belt, doors: Doors, bento: Bento, fan: Fan },
};
