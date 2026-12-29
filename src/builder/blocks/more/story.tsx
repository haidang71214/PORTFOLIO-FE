"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Item } from "../../types";
import { isPicture, list, str } from "../../utils";
import { Paragraphs, Pic, Portrait, Section, useMotion, type BlockView } from "../base";
import { Flat, Stage, firstSentence, useTurn, vars, type Looks } from "./kit";

// Bốn loại khối rút ra từ những mẫu đẹp nhất: biểu đồ, màn hình sản phẩm, chuyến đi, phỏng vấn

// ── Biểu đồ ───────────────────────────────────────────────────────────
interface Series { name: string; texts: string[]; values: number[] }
interface ChartProps { title: string; body: string; unit: string; source: string; labels: string[]; series: Series[]; top: number }

/** Có dấu chấm phẩy thì dấu phẩy là phần lẻ, không có thì dấu phẩy ngăn các số */
const cut = (text = "") => text.split(text.includes(";") ? ";" : ",").map((part) => part.trim()).filter(Boolean);
const number = (text: string) => Number(text.replace(/\s/g, "").replace(",", ".")) || 0;
const last = <T,>(from: T[]) => from[from.length - 1];

const withChart = (View: (props: ChartProps) => ReactNode): BlockView => function ChartLook({ p }) {
  const series = list(p).map((item) => ({ name: item.name ?? "", texts: cut(item.values) })).filter((item) => item.texts.length).slice(0, 12).map((item) => ({ ...item, values: item.texts.map(number) }));
  if (!series.length) return null;
  const width = Math.max(...series.map((item) => item.values.length));
  const names = cut(str(p, "labels"));
  const labels = Array.from({ length: width }, (_, index) => names[index] ?? String(index + 1));
  return <View title={str(p, "title")} body={str(p, "body")} unit={str(p, "unit")} source={str(p, "source")} labels={labels} series={series} top={Math.max(1, ...series.flatMap((item) => item.values))} />;
};

/** Khung chung: tên, lời giải thích, hình, nguồn, và bảng số cho trình đọc màn hình */
function Plot({ chart, children, className = "" }: { chart: ChartProps; children: ReactNode; className?: string }) {
  const { title, body, source, labels, series, unit } = chart;
  return (
    <Section title={title} className="pfm-chart">
      {body && <Paragraphs text={body} />}
      <figure className={className}>
        <div aria-hidden="true">{children}</div>
        <div className="pf-sr"><table>
          <caption>{[title, unit].filter(Boolean).join(", ")}</caption>
          <thead><tr><td />{labels.map((label, index) => <th key={index} scope="col">{label}</th>)}</tr></thead>
          <tbody>{series.map((item, index) => <tr key={index}><th scope="row">{item.name}</th>{item.texts.map((text, at) => <td key={at}>{text}</td>)}</tr>)}</tbody>
        </table></div>
        {source && <figcaption>{source}</figcaption>}
      </figure>
    </Section>
  );
}
const withUnit = (text: string | undefined, unit: string) => text ? `${text}${unit ? (unit === "%" ? "%" : ` ${unit}`) : ""}` : "";

/** Chú thích kiêm chỗ đọc số: rê tới cột nào thì hiện số của cột đó */
const Readout = ({ chart: { series, labels, unit }, at }: { chart: ChartProps; at: number }) => (
  <div className="pfm-readout"><b>{labels[at]}</b><ul>{series.slice(0, 3).map((item, index) => <li key={index} data-line={index}><i /><span>{item.name}</span><strong>{withUnit(item.texts[at], unit)}</strong></li>)}</ul></div>
);
const Labels = ({ labels, at }: { labels: string[]; at?: number }) => <ol className="pfm-xaxis" style={vars({ "--n": labels.length })}>{labels.map((label, index) => <li key={index} className={index === at ? "is-on" : ""} data-thin={labels.length > 7 && index % 2 === 1 && index < labels.length - 1 ? "" : undefined}>{label}</li>)}</ol>;

const LineChart = withChart((all) => {
  const chart = { ...all, series: all.series.slice(0, 3) };
  const { labels, series, top } = { ...chart, top: Math.max(1, ...chart.series.flatMap((item) => item.values)) };
  const [on, setOn] = useState(labels.length - 1);
  const at = Math.min(on, labels.length - 1);
  const x = (index: number) => ((index + 0.5) / labels.length) * 100;
  const y = (value: number) => 100 - Math.max(0, value / top) * 90;
  const path = (values: number[]) => values.map((value, index) => `${index ? "L" : "M"}${x(index)} ${y(value)}`).join("");
  return (
    <Plot chart={chart}>
      <Readout chart={chart} at={at} />
      <Stage className="pfm-lineplot">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path className="pfm-area" d={`${path(series[0].values)}L${x(series[0].values.length - 1)} 100L${x(0)} 100Z`} />
          {series.map((item, index) => <path key={index} data-line={index} d={path(item.values)} />)}
        </svg>
        <span className="pfm-cross" style={{ left: `${x(at)}%` }} />
        {series.map((item, index) => item.values[at] !== undefined && <i key={index} data-line={index} style={{ left: `${x(at)}%`, top: `${y(item.values[at])}%` }} />)}
        <div>{labels.map((label, index) => <span key={index} onPointerEnter={() => setOn(index)} onPointerDown={() => setOn(index)} />)}</div>
      </Stage>
      <Labels labels={labels} at={at} />
    </Plot>
  );
});

const ColumnChart = withChart((all) => {
  const chart = { ...all, series: all.series.slice(0, 3) };
  const { labels, series } = chart;
  const top = Math.max(1, ...series.flatMap((item) => item.values));
  const [on, setOn] = useState(labels.length - 1);
  const at = Math.min(on, labels.length - 1);
  return (
    <Plot chart={chart}>
      <Readout chart={chart} at={at} />
      <Stage className="pfm-cols">{labels.map((label, index) => (
        <div key={index} className={index === at ? "is-on" : ""} style={vars({ "--i": index })} onPointerEnter={() => setOn(index)} onPointerDown={() => setOn(index)}>
          {series.map((item, row) => <i key={row} data-line={row} style={{ height: `${Math.max(0, (item.values[index] ?? 0) / top) * 100}%` }} />)}
        </div>
      ))}</Stage>
      <Labels labels={labels} at={at} />
    </Plot>
  );
});

const HeatChart = withChart((chart) => {
  const { labels, series, top, unit } = chart;
  const peak = series.flatMap((item, row) => item.values.map((value, col) => ({ row, col, value }))).reduce((best, cell) => cell.value > best.value ? cell : best);
  const [spot, setSpot] = useState<[number, number] | null>(null);
  const [row, col] = spot && series[spot[0]]?.texts[spot[1]] ? spot : [peak.row, peak.col];
  return (
    <Plot chart={chart}>
      <p className="pfm-heat-read"><strong>{withUnit(series[row].texts[col], unit)}</strong> <span>{series[row].name}, {labels[col]}</span></p>
      <Stage className="pfm-heat" style={vars({ "--n": labels.length })}>
        {series.map((item, y) => <div key={y}><b><span>{item.name}</span></b>{labels.map((label, x) => <i key={x} className={x === col && y === row ? "is-on" : ""} style={vars({ "--p": `${Math.round(8 + Math.max(0, (item.values[x] ?? 0) / top) * 92)}%`, "--i": x + y })} onPointerEnter={() => setSpot([y, x])} onPointerDown={() => setSpot([y, x])} />)}</div>)}
        <div><b />{labels.map((label, index) => <small key={index} data-thin={labels.length > 7 && index % 2 ? "" : undefined}>{label}</small>)}</div>
      </Stage>
    </Plot>
  );
});

/** Giữ các nhãn cách nhau đủ xa, vẫn đúng thứ tự cao thấp */
function spread(places: number[], gap: number): number[] {
  const order = places.map((place, index) => ({ place, index })).sort((a, b) => a.place - b.place);
  order.forEach((item, index) => { if (index) item.place = Math.max(item.place, order[index - 1].place + gap); });
  const over = last(order).place - 100;
  if (over > 0) for (let index = order.length - 1, limit = 100; index >= 0; index--, limit -= gap) order[index].place = Math.min(order[index].place, limit);
  return order.sort((a, b) => a.index - b.index).map((item) => item.place);
}
const SlopeChart = withChart((all) => {
  const chart = { ...all, series: all.series.slice(0, 6) };
  const { labels, series, unit } = chart;
  const ends = series.map((item) => [item.values[0], last(item.values)]);
  const flat = ends.flat();
  const [low, high] = [Math.min(...flat), Math.max(...flat)];
  const y = (value: number) => 96 - ((value - low) / (high - low || 1)) * 92;
  const best = ends.reduce((top, [from, to], index) => to - from > ends[top][1] - ends[top][0] ? index : top, 0);
  const [on, setOn] = useState<number | null>(null);
  const lit = on ?? best;
  const left = spread(ends.map(([from]) => y(from)), 15);
  const right = spread(ends.map(([, to]) => y(to)), 15);
  return (
    <Plot chart={chart}>
      <Stage className="pfm-slope">
        <p><b>{labels[0]}</b><b>{last(labels)}</b></p>
        <ul>{series.map((item, index) => <li key={index} className={index === lit ? "is-on" : ""} style={{ top: `${left[index]}%` }}>{withUnit(item.texts[0], unit)}</li>)}</ul>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">{ends.map(([from, to], index) => <path key={index} className={index === lit ? "is-on" : ""} d={`M0 ${y(from)}L100 ${y(to)}`} />)}</svg>
        <ul>{series.map((item, index) => <li key={index} className={index === lit ? "is-on" : ""} style={{ top: `${right[index]}%` }} onPointerEnter={() => setOn(index)} onPointerDown={() => setOn(index)}><span><strong>{withUnit(last(item.texts), unit)}</strong> {item.name}</span></li>)}</ul>
      </Stage>
    </Plot>
  );
});

/** Chia đúng một trăm ô theo tỉ lệ, phần dư lớn được cộng trước */
function hundred(values: number[]): number[] {
  const total = values.reduce((sum, value) => sum + Math.max(0, value), 0) || 1;
  const exact = values.map((value) => (Math.max(0, value) / total) * 100);
  const cells = exact.map(Math.floor);
  const spare = 100 - cells.reduce((sum, value) => sum + value, 0);
  exact.map((value, index) => ({ rest: value - cells[index], index })).sort((a, b) => b.rest - a.rest).slice(0, spare).forEach(({ index }) => { cells[index] += 1; });
  return cells;
}
const WaffleChart = withChart((all) => {
  const chart = { ...all, series: all.series.slice(0, 4) };
  const share = hundred(chart.series.map((item) => last(item.values)));
  const cells = share.flatMap((count, index) => Array.from({ length: count }, () => index));
  return (
    <Plot chart={chart} className="pfm-waffle">
      <Stage>{cells.map((owner, index) => <i key={index} data-part={owner} style={vars({ "--i": index })} />)}</Stage>
      <ul>{chart.series.map((item, index) => <li key={index}><i data-part={index} /><strong>{share[index]}%</strong><span>{item.name}</span></li>)}</ul>
    </Plot>
  );
});

const JarChart = withChart((all) => {
  const chart = { ...all, series: all.series.slice(0, 6) };
  const full = Math.max(100, ...chart.series.map((item) => last(item.values)));
  return <Plot chart={chart}><Stage className="pfm-jars">{chart.series.map((item, index) => <div key={index}><span><i style={vars({ "--level": `${Math.max(0, last(item.values) / full) * 100}%`, "--i": index })} /></span><strong>{withUnit(last(item.texts), chart.unit || "%")}</strong><b>{item.name}</b></div>)}</Stage></Plot>;
});

const CoinChart = withChart((all) => {
  const chart = { ...all, series: all.series.slice(0, 6) };
  const top = Math.max(1, ...chart.series.map((item) => last(item.values)));
  return <Plot chart={chart}><Stage className="pfm-coins">{chart.series.map((item, index) => <div key={index}><strong>{withUnit(last(item.texts), chart.unit)}</strong><span>{Array.from({ length: Math.max(1, Math.round((Math.max(0, last(item.values)) / top) * 14)) }, (_, coin) => <i key={coin} style={vars({ "--i": coin + index * 2, "--shift": `${[0, 3, -2, 1, -3][(coin + index) % 5]}px` })} />)}</span><b>{item.name}</b></div>)}</Stage></Plot>;
});

const RaceChart = withChart((all) => {
  const chart = { ...all, series: all.series.slice(0, 7) };
  const { labels, series, unit } = chart;
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 1500, labels.length > 1);
  const moving = useMotion();
  const at = (turn + labels.length - 1) % labels.length;
  const now = series.map((item) => item.values[at] ?? last(item.values));
  const top = Math.max(1, ...now);
  const rank = now.map((value, index) => now.filter((other, place) => other > value || (other === value && place < index)).length);
  return (
    <Section title={chart.title} className="pfm-chart">
      {chart.body && <Paragraphs text={chart.body} />}
      <figure>
        <div ref={ref} className={`pfm-race ${moving ? "is-moving" : ""}`} style={vars({ "--n": series.length })}>
          <ul>{series.map((item, index) => <li key={index} className={rank[index] === 0 ? "is-on" : ""} style={vars({ "--rank": rank[index], "--w": `${Math.max(2, (now[index] / top) * 100)}%` })}><b><span>{item.name}</span></b><span><i /><strong>{withUnit(item.texts[at] ?? last(item.texts), unit)}</strong></span></li>)}</ul>
        </div>
        {labels.length > 1 && <div className="pfm-race-steps">{labels.map((label, index) => <button key={index} type="button" aria-pressed={index === at} onClick={() => setTurn((index + 1) % labels.length)}>{label}</button>)}</div>}
        {chart.source && <figcaption>{chart.source}</figcaption>}
      </figure>
    </Section>
  );
});

// ── Màn hình sản phẩm ─────────────────────────────────────────────────
interface ScreenProps { title: string; body: string; screens: Item[] }
const withScreens = (View: (props: ScreenProps) => ReactNode): BlockView => function ScreenLook({ p }) {
  const screens = list(p).filter((item) => isPicture(item.image)).slice(0, 8);
  return <View title={str(p, "title")} body={str(p, "body")} screens={screens.length ? screens : [{ image: "", name: "", body: "" }]} />;
};
const Phone = ({ item, className = "" }: { item: Item; className?: string }) => <span className={`pfm-phone ${className}`}><Pic src={item.image} alt={item.name} /></span>;
const Browser = ({ item, className = "", children }: { item?: Item; className?: string; children?: ReactNode }) => <span className={`pfm-browser ${className}`}><span aria-hidden="true"><i /><i /><i /></span><span>{children ?? <Pic src={item?.image} alt={item?.name} />}</span></span>;

const PhoneTour = withScreens(({ title, body, screens }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 3600, screens.length > 1);
  const at = turn % screens.length;
  return (
    <Section className="pfm-tour">
      <div ref={ref}><span className="pfm-phone">{screens.map((item, index) => <Pic key={index} src={item.image} alt={index === at ? item.name : ""} className={index === at ? "is-on" : ""} />)}</span></div>
      <div>{title && <h2 className="pf-h2">{title}</h2>}{body && <Paragraphs text={body} />}
        {screens.some((item) => item.name) && <ol>{screens.map((item, index) => <li key={index}><button type="button" aria-pressed={index === at} onClick={() => setTurn(index)}><b>{item.name}</b>{item.body && <span>{item.body}</span>}</button></li>)}</ol>}
      </div>
    </Section>
  );
});

const PhoneTrio = withScreens(({ title, body, screens }) => {
  const three = screens.length > 1 ? [1, 0, 2].map((index) => screens[index % screens.length]) : screens;
  return <Section title={title} className="pfm-trio">{body && <Paragraphs text={body} />}<Stage as="ul">{three.map((item, index) => <li key={index} data-n={three.length}><Phone item={item} />{item.name && <b>{item.name}</b>}{item.body && <p>{item.body}</p>}</li>)}</Stage></Section>;
});

const LongPage = withScreens(({ title, body, screens }) => {
  const moving = useMotion();
  return <Section title={title} className="pfm-longpage">{body && <Paragraphs text={body} />}<div>{screens.slice(0, 4).map((item, index) => <figure key={index}><Browser><span className={moving ? "is-moving" : ""} style={vars({ "--i": index })}><Pic src={item.image} alt={item.name} /></span></Browser>{(item.name || item.body) && <figcaption><b>{item.name}</b>{item.body && <span>{item.body}</span>}</figcaption>}</figure>)}</div></Section>;
});

const DeskAndPhone = withScreens(({ title, body, screens: [wide, narrow = wide, ...rest] }) => (
  <Section className="pfm-deskphone">
    <Stage><span className="pfm-laptop"><span><Pic src={wide.image} alt={wide.name} /></span></span><Phone item={narrow} /></Stage>
    <div>{title && <h2 className="pf-h2">{title}</h2>}{body && <Paragraphs text={body} />}<ul>{[wide, narrow, ...rest].filter((item, index, all) => item.name && all.indexOf(item) === index).map((item, index) => <li key={index}><b>{item.name}</b>{item.body && <span>{item.body}</span>}</li>)}</ul></div>
  </Section>
));

const ScreenWall = withScreens(({ title, body, screens }) => {
  const moving = useMotion();
  const column = (from: number) => Array.from({ length: Math.max(4, screens.length) }, (_, index) => screens[(index + from) % screens.length]);
  return (
    <Section className="pf-bleed pfm-wall">
      <div className={moving ? "is-moving" : ""} aria-hidden="true">{[0, 1, 2, 3, 4].map((row) => <div key={row}>{[0, 1].map((copy) => <div key={copy}>{column(row * 2 + (row % 2)).map((item, index) => <span key={index} className="pfm-phone"><Flat src={item.image} width={480} /></span>)}</div>)}</div>)}</div>
      <div>{title && <h2>{title}</h2>}{body && <Paragraphs text={body} />}</div>
    </Section>
  );
});

// ── Chuyến đi ─────────────────────────────────────────────────────────
const withStops = (View: (props: { title: string; body: string; stops: Item[] }) => ReactNode): BlockView => function RouteLook({ p }) {
  const stops = list(p).filter((item) => item.name || item.body || item.image);
  return stops.length ? <View title={str(p, "title")} body={str(p, "body")} stops={stops} /> : null;
};
const DrawnMap = withStops(({ title, body, stops }) => (
  <Section title={title} className="pfm-map">{body && <Paragraphs text={body} />}
    <ol>{stops.map((stop, index) => (
      <li key={index}><Stage>
        {index < stops.length - 1 && <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={index % 2 ? "M80 0C80 55 20 45 20 100" : "M20 0C20 55 80 45 80 100"} /></svg>}
        <i aria-hidden="true">{index + 1}</i>
        {isPicture(stop.image) && <Pic src={stop.image} className="pf-r43" />}
        <div>{stop.time && <p>{stop.time}</p>}<h3>{stop.name}</h3>{stop.body && <Paragraphs text={stop.body} />}</div>
      </Stage></li>
    ))}</ol>
  </Section>
));
const Days = withStops(({ title, body, stops }) => (
  <Section title={title} className="pfm-days">{body && <Paragraphs text={body} />}
    <ol>{stops.map((stop, index) => <li key={index}><b aria-hidden="true">{index + 1}</b><div>{stop.time && <p>{stop.time}</p>}<h3>{stop.name}</h3>{stop.body && <Paragraphs text={stop.body} />}</div>{isPicture(stop.image) && <Pic src={stop.image} />}</li>)}</ol>
  </Section>
));
const Tickets = withStops(({ title, body, stops }) => (
  <Section title={title} className="pfm-passes">{body && <Paragraphs text={body} />}
    <ol>{stops.map((stop, index) => <li key={index}>{isPicture(stop.image) && <Pic src={stop.image} />}<div>{index > 0 && <><span>{stops[index - 1].name}</span><i aria-hidden="true" /></>}<h3>{stop.name}</h3>{stop.body && <Paragraphs text={stop.body} />}</div><p><b aria-hidden="true">{String(index + 1).padStart(2, "0")}</b>{stop.time}</p></li>)}</ol>
  </Section>
));

// ── Phỏng vấn ─────────────────────────────────────────────────────────
interface TalkProps { title: string; name: string; role: string; image: string; asks: Item[] }
const withTalk = (View: (props: TalkProps) => ReactNode): BlockView => function TalkLook({ p }) {
  const asks = list(p).filter((item) => item.q || item.a);
  return asks.length ? <View title={str(p, "title")} name={str(p, "name")} role={str(p, "role")} image={str(p, "image")} asks={asks} /> : null;
};
const Who = ({ talk: { name, role } }: { talk: TalkProps }) => name || role ? <p className="pfm-who"><b>{name}</b>{role && <span>{role}</span>}</p> : null;

const Transcript = withTalk((talk) => <Section title={talk.title} className="pfm-transcript"><Who talk={talk} /><dl>{talk.asks.map((item, index) => <div key={index}><dt>{item.q}</dt><dd>{index === 0 && <b>{talk.name}</b>}<Paragraphs text={item.a ?? ""} /></dd></div>)}</dl></Section>);

const PortraitTalk = withTalk((talk) => <Section className="pfm-portraittalk"><div>{isPicture(talk.image) ? <Pic src={talk.image} alt={talk.name} /> : <Portrait src={talk.image} name={talk.name || "?"} />}<Who talk={talk} /></div><div>{talk.title && <h2 className="pf-h2">{talk.title}</h2>}<dl>{talk.asks.map((item, index) => { const [lead, rest] = firstSentence(item.a ?? ""); return <div key={index}><dt>{item.q}</dt><dd><strong>{lead}</strong>{rest && <Paragraphs text={rest} />}</dd></div>; })}</dl></div></Section>);

const Tape = withTalk((talk) => {
  const [at, setAt] = useState(0);
  const moving = useMotion();
  const item = talk.asks[Math.min(at, talk.asks.length - 1)];
  return (
    <Section title={talk.title} className="pfm-tapetalk">
      <div><div className={`pfm-cassette ${moving ? "is-moving" : ""}`} aria-hidden="true"><p><b>{talk.name}</b><span>{talk.role}</span></p><span><i /><i /></span><em /></div>
        <ol>{talk.asks.map((ask, index) => <li key={index}><button type="button" aria-pressed={index === at} onClick={() => setAt(index)}>{ask.q}</button></li>)}</ol></div>
      <div aria-live="polite"><blockquote key={at}><Paragraphs text={item.a ?? ""} /></blockquote><Who talk={talk} /></div>
    </Section>
  );
});

const Subtitles = withTalk((talk) => {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useTurn(ref, 5600, talk.asks.length > 1);
  const at = turn % talk.asks.length;
  return (
    <Section className="pf-bleed pfm-subtitles"><div ref={ref}>
      <Pic src={talk.image} />
      <div>{talk.title && <h2>{talk.title}</h2>}<Who talk={talk} /></div>
      <div key={at}><p>{talk.asks[at].q}</p><blockquote>{talk.asks[at].a}</blockquote></div>
      {talk.asks.length > 1 && <ol>{talk.asks.map((ask, index) => <li key={index}><button type="button" aria-label={ask.q} aria-pressed={index === at} onClick={() => setTurn(index)} /></li>)}</ol>}
    </div></Section>
  );
});

export const STORY: Record<string, Looks> = {
  chart: { line: LineChart, columns: ColumnChart, heat: HeatChart, slope: SlopeChart, waffle: WaffleChart, jars: JarChart, coins: CoinChart, race: RaceChart },
  screens: { tour: PhoneTour, trio: PhoneTrio, long: LongPage, desk: DeskAndPhone, wall: ScreenWall },
  route: { map: DrawnMap, days: Days, passes: Tickets },
  interview: { portrait: PortraitTalk, transcript: Transcript, tape: Tape, subtitles: Subtitles },
};
