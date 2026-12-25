"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Circle, Copy, ImagePlus, Loader2, Minus, MousePointer2, PenLine, Redo2, Square, Trash2, Type, Undo2 } from "@/components/site/icons";
import { toast } from "sonner";
import { useCreateComponentMutation, useUpdateComponentMutation } from "@/store/queries/builder";
import { ShapeView, paint } from "../blocks/custom";
import { PageFrame } from "../PageView";
import { SAMPLE_DATA } from "../sample";
import { DEFAULT_THEME } from "../theme";
import type { CustomComponent, Design, PageTheme, Shape } from "../types";
import { uid } from "../utils";
import { useImageUpload } from "./Fields";
import { Dialog } from "./PublishDialog";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

type Tool = "select" | "text" | "rect" | "ellipse" | "line" | "path";
const TOOLS = [["select", "Chọn", MousePointer2], ["path", "Vẽ tay", PenLine], ["text", "Chữ", Type], ["rect", "Hình chữ nhật", Square], ["ellipse", "Hình tròn", Circle], ["line", "Đường thẳng", Minus]] as const;
const SIZES = [["800x500", "Ngang"], ["600x600", "Vuông"], ["500x700", "Dọc"], ["1200x300", "Dải dài"]] as const;
const THEME_COLORS = [["theme-text", "Màu chữ"], ["theme-accent", "Màu nhấn"], ["theme-bg", "Màu nền"], ["none", "Trong suốt"]] as const;
const MAX_ITEMS = 200;

type Point = [number, number];
const round = (value: number) => Math.round(value * 10) / 10;

/** Nét vẽ tay: bỏ bớt điểm sát nhau rồi nối bằng đường cong, đổi về khung 100x100 */
export function strokeToShape(points: Point[], look: Partial<Shape>): Shape | null {
  const kept = points.filter((point, index) => index === 0 || index === points.length - 1 || Math.hypot(point[0] - points[index - 1][0], point[1] - points[index - 1][1]) > 1.5);
  if (kept.length < 2) return null;
  const xs = kept.map(([x]) => x);
  const ys = kept.map(([, y]) => y);
  const x = Math.min(...xs), y = Math.min(...ys);
  const w = Math.max(4, Math.max(...xs) - x), h = Math.max(4, Math.max(...ys) - y);
  const at = ([px, py]: Point) => `${round(((px - x) / w) * 100)} ${round(((py - y) / h) * 100)}`;
  let d = `M${at(kept[0])}`;
  for (let index = 1; index < kept.length - 1; index += 1) {
    const [a, b] = [kept[index], kept[index + 1]];
    d += ` Q${at(a)} ${at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])}`;
  }
  d += ` L${at(kept[kept.length - 1])}`;
  return { id: uid(), kind: "path", x: round(x), y: round(y), w: round(w), h: round(h), d, ...look };
}

function ColorField({ label, value, theme, onChange }: { label: string; value: string; theme: PageTheme; onChange: (value: string) => void }) {
  const t = useT();
  const now = { ...DEFAULT_THEME, ...theme };
  const swatch: Record<string, string> = { "theme-text": now.text, "theme-accent": now.accent, "theme-bg": now.bg };
  return (
    <div className="ed-field" role="group" aria-label={label}>
      <span className="ed-label">{label}</span>
      <div className="ed-swatches">
        {THEME_COLORS.map(([id, name]) => <button key={id} type="button" title={t(name)} aria-label={t(name)} aria-pressed={value === id} className={id === "none" ? "is-none" : ""} style={{ background: swatch[id] }} onClick={() => onChange(id)} />)}
        <input type="color" aria-label={t("{}, màu tự chọn", label)} value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#d9331a"} onChange={(event) => onChange(event.target.value)} />
      </div>
    </div>
  );
}

export function Designer({ component, theme, onClose, onSaved }: { component: CustomComponent | null; theme: PageTheme; onClose: () => void; onSaved: (made: CustomComponent) => void }) {
  const t = useT();
  const [name, setName] = useState(component?.name ?? "");
  const [steps, setSteps] = useState<{ past: Design[]; now: Design; future: Design[] }>({ past: [], now: component?.design ?? { w: 800, h: 500, bg: "none", items: [] }, future: [] });
  const [tool, setTool] = useState<Tool>(component ? "select" : "path");
  const [picked, setPicked] = useState("");
  const [live, setLive] = useState<Shape | null>(null);
  const [trail, setTrail] = useState<Point[]>([]);
  const [look, setLook] = useState({ fill: "theme-accent", stroke: "theme-text", strokeWidth: 6 });
  const [leaving, setLeaving] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const lastTag = useRef("");
  const { send, isLoading: uploading } = useImageUpload();
  const [create, creating] = useCreateComponentMutation();
  const [update, updating] = useUpdateComponentMutation();
  const design = steps.now;
  const current = design.items.find((item) => item.id === picked);
  const busy = creating.isLoading || updating.isLoading;

  const commit = (next: Design, tag = "") => {
    const merge = tag !== "" && tag === lastTag.current;
    lastTag.current = tag;
    setSteps((old) => ({ past: merge ? old.past : [...old.past, old.now].slice(-60), now: next, future: [] }));
  };
  const setItems = (items: Shape[], tag?: string) => commit({ ...design, items }, tag);
  const patch = (change: Partial<Shape>, tag?: string) => setItems(design.items.map((item) => item.id === picked ? { ...item, ...change } : item), tag && `${picked}-${tag}`);
  const add = (shape: Shape) => {
    if (design.items.length >= MAX_ITEMS) return void toast.error(t("Một bản vẽ có tối đa {} hình", MAX_ITEMS));
    setItems([...design.items, shape]);
    setPicked(shape.id);
  };
  const undo = () => { lastTag.current = ""; setSteps((old) => old.past.length ? { past: old.past.slice(0, -1), now: old.past.at(-1)!, future: [old.now, ...old.future] } : old); };
  const redo = () => { lastTag.current = ""; setSteps((old) => old.future.length ? { past: [...old.past, old.now], now: old.future[0], future: old.future.slice(1) } : old); };
  const drop = () => { setItems(design.items.filter((item) => item.id !== picked)); setPicked(""); };
  const reorder = (step: -1 | 1) => {
    const from = design.items.findIndex((item) => item.id === picked);
    const to = from + step;
    if (!design.items[to]) return;
    const items = [...design.items];
    [items[from], items[to]] = [items[to], items[from]];
    setItems(items);
  };

  const keys = useRef<(event: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keys.current = (event) => {
      if ((event.target as HTMLElement).closest("input, textarea, select")) return;
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && key === "z") { event.preventDefault(); if (event.shiftKey) redo(); else undo(); return; }
      if (!current) return;
      if (key === "delete" || key === "backspace") { event.preventDefault(); drop(); return; }
      const step = event.shiftKey ? 10 : 1;
      const way = { arrowup: [0, -step], arrowdown: [0, step], arrowleft: [-step, 0], arrowright: [step, 0] }[key];
      if (way) { event.preventDefault(); patch({ x: current.x + way[0], y: current.y + way[1] }, "nudge"); }
    };
  });
  useEffect(() => {
    const run = (event: KeyboardEvent) => keys.current(event);
    window.addEventListener("keydown", run);
    return () => window.removeEventListener("keydown", run);
  }, []);

  const point = (event: { clientX: number; clientY: number }): Point => {
    const box = svg.current!.getBoundingClientRect();
    return [round(((event.clientX - box.left) / box.width) * design.w), round(((event.clientY - box.top) / box.height) * design.h)];
  };
  const follow = (onMove: (event: PointerEvent) => void, onEnd: () => void) => {
    const end = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      onEnd();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  const startDraw = (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    const from = point(event);
    if (tool === "select") return setPicked("");
    event.preventDefault();
    if (tool === "text") {
      add({ id: uid(), kind: "text", x: from[0], y: from[1], w: 280, h: 60, text: t("Chữ của bạn"), fontSize: 44, bold: true, align: "start", fill: look.stroke === "none" ? "theme-text" : look.stroke });
      setTool("select");
      return;
    }
    if (tool === "path") {
      const points: Point[] = [from];
      setPicked("");
      follow((step) => { points.push(point(step)); setTrail([...points]); }, () => {
        setTrail([]);
        const shape = strokeToShape(points, { fill: "none", stroke: look.stroke, strokeWidth: look.strokeWidth });
        if (shape) { add(shape); setPicked(""); }
      });
      return;
    }
    const base: Shape = { id: uid(), kind: tool, x: from[0], y: from[1], w: 0, h: 0, ...(tool === "line" ? { stroke: look.stroke, strokeWidth: look.strokeWidth } : { fill: look.fill, stroke: "none", strokeWidth: 0 }) };
    let shape = base;
    follow((step) => {
      const [x, y] = point(step);
      let [w, h] = [x - from[0], y - from[1]];
      if (step.shiftKey && tool !== "line") { const side = Math.max(Math.abs(w), Math.abs(h)); [w, h] = [Math.sign(w || 1) * side, Math.sign(h || 1) * side]; }
      // Đường thẳng giữ được hướng kéo, còn hình khác luôn có cạnh dương
      shape = tool === "line" ? { ...base, w, h } : { ...base, x: Math.min(from[0], from[0] + w), y: Math.min(from[1], from[1] + h), w: Math.abs(w), h: Math.abs(h) };
      setLive(shape);
    }, () => {
      setLive(null);
      // Chỉ bấm mà không kéo thì đặt sẵn một hình vừa mắt
      add(Math.hypot(shape.w, shape.h) < 6 ? { ...base, w: 160, h: tool === "line" ? 0 : 160 } : shape);
      setTool("select");
    });
  };

  const startMove = (event: React.PointerEvent, shape: Shape) => {
    if (tool !== "select" || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    setPicked(shape.id);
    const from = point(event);
    let next = shape;
    follow((step) => { const [x, y] = point(step); next = { ...shape, x: round(shape.x + x - from[0]), y: round(shape.y + y - from[1]) }; setLive(next); }, () => {
      setLive(null);
      if (next !== shape) setItems(design.items.map((item) => item.id === shape.id ? next : item));
    });
  };
  const startResize = (event: React.PointerEvent, shape: Shape) => {
    event.preventDefault();
    event.stopPropagation();
    const from = point(event);
    let next = shape;
    follow((step) => {
      const [x, y] = point(step);
      const angle = (-(shape.rotate ?? 0) * Math.PI) / 180;
      const dx = (x - from[0]) * Math.cos(angle) - (y - from[1]) * Math.sin(angle);
      const dy = (x - from[0]) * Math.sin(angle) + (y - from[1]) * Math.cos(angle);
      const min = shape.kind === "line" ? -Infinity : 8;
      let w = Math.max(min, shape.w + dx);
      let h = Math.max(min, shape.h + dy);
      if (step.shiftKey && shape.w && shape.h) { const scale = Math.max(w / shape.w, h / shape.h); w = shape.w * scale; h = shape.h * scale; }
      next = { ...shape, w: round(w), h: round(h), ...(shape.kind === "text" && { fontSize: Math.max(8, Math.round((shape.fontSize ?? 32) * (h / shape.h))) }) };
      setLive(next);
    }, () => { setLive(null); setItems(design.items.map((item) => item.id === shape.id ? next : item)); });
  };

  const placeImage = async (chosen: File) => {
    const [src] = await send([chosen]);
    if (!src) return;
    const image = new Image();
    image.onload = image.onerror = () => {
      const ratio = image.naturalWidth && image.naturalHeight ? image.naturalWidth / image.naturalHeight : 1;
      const w = Math.min(design.w * 0.6, design.h * 0.6 * ratio);
      add({ id: uid(), kind: "image", src, x: round((design.w - w) / 2), y: round((design.h - w / ratio) / 2), w: round(w), h: round(w / ratio) });
      setTool("select");
    };
    image.src = src;
  };

  const save = async () => {
    if (!design.items.length) return void toast.error(t("Bản vẽ đang trống. Vẽ một nét rồi lưu nhé."));
    const body = { name: name.trim() || t("Hình của tôi"), design };
    try {
      const made = component ? await update({ id: component.id, ...body }).unwrap() : await create(body).unwrap();
      toast.success(t("Đã lưu bản vẽ"));
      onSaved(made);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const close = () => steps.past.length && !leaving ? setLeaving(true) : onClose();

  const items = design.items.map((item) => live?.id === item.id ? live : item);
  const box = live ?? current;
  const number = (label: string, value: number, set: (value: number) => void, min: number, max: number) => (
    <label className="ed-field"><span className="ed-label">{label}</span><input className="ed-input" type="number" min={min} max={max} value={value} onChange={(event) => { const next = Number(event.target.value); if (Number.isFinite(next)) set(Math.min(max, Math.max(min, next))); }} /></label>
  );

  return (
    <Dialog title={component ? t("Sửa bản vẽ") : t("Vẽ component")} onClose={close} className="ed-dialog-full">
      <div className="ed-draw">
        <div className="ed-draw-tools" role="toolbar" aria-label={t("Dụng cụ vẽ")}>
          {TOOLS.map(([id, label, Icon]) => <button key={id} type="button" className="ed-icon" title={t(label)} aria-label={t(label)} aria-pressed={tool === id} onClick={() => setTool(id)}><Icon size={19} /></button>)}
          <button type="button" className="ed-icon" title={t("Ảnh")} aria-label={t("Thêm ảnh")} disabled={uploading} onClick={() => file.current?.click()}>{uploading ? <Loader2 size={19} className="ed-spin" /> : <ImagePlus size={19} />}</button>
          <input ref={file} type="file" hidden accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(event) => { const chosen = event.target.files?.[0]; event.target.value = ""; if (chosen) placeImage(chosen); }} />
          <button type="button" className="ed-icon" aria-label={t("Hoàn tác nét vẽ")} title={t("Hoàn tác")} disabled={!steps.past.length} onClick={undo}><Undo2 size={19} /></button>
          <button type="button" className="ed-icon" aria-label={t("Làm lại nét vẽ")} title={t("Làm lại")} disabled={!steps.future.length} onClick={redo}><Redo2 size={19} /></button>
        </div>
        <div className="ed-draw-stage">
          <PageFrame theme={theme} data={SAMPLE_DATA} blocks={[]} mode="edit" className="ed-draw-page">
            <svg ref={svg} viewBox={`0 0 ${design.w} ${design.h}`} style={{ aspectRatio: `${design.w} / ${design.h}`, maxWidth: `calc((100dvh - 260px) * ${design.w / design.h})` }} className={`ed-draw-svg is-${tool}`} role="application" aria-label={t("Mặt giấy vẽ")} onPointerDown={startDraw}>
              <rect width={design.w} height={design.h} fill={paint(design.bg, "none")} />
              {items.map((item) => (
                <g key={item.id} onPointerDown={(event) => startMove(event, item)}>
                  <ShapeView shape={item} />
                  {tool === "select" && <rect x={Math.min(item.x, item.x + item.w) - 6} y={Math.min(item.y, item.y + item.h) - 6} width={Math.abs(item.w) + 12} height={Math.abs(item.h) + 12} fill="transparent" transform={item.rotate ? `rotate(${item.rotate} ${item.x + item.w / 2} ${item.y + item.h / 2})` : undefined} />}
                </g>
              ))}
              {live && !design.items.some((item) => item.id === live.id) && <ShapeView shape={live} />}
              {trail.length > 1 && <polyline points={trail.map((one) => one.join(",")).join(" ")} fill="none" stroke={paint(look.stroke, "theme-text")} strokeWidth={look.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />}
              {box && picked === box.id && (
                <g transform={box.rotate ? `rotate(${box.rotate} ${box.x + box.w / 2} ${box.y + box.h / 2})` : undefined}>
                  <rect x={Math.min(box.x, box.x + box.w)} y={Math.min(box.y, box.y + box.h)} width={Math.abs(box.w)} height={Math.abs(box.h)} className="ed-draw-box" />
                  <circle cx={box.x + box.w} cy={box.y + box.h} r={design.w / 90} className="ed-draw-handle" onPointerDown={(event) => startResize(event, box)} />
                </g>
              )}
            </svg>
          </PageFrame>
        </div>
        <div className="ed-draw-side">
          <label className="ed-field"><span className="ed-label">{t("Tên")}</span><input className="ed-input" value={name} maxLength={80} placeholder={t("Hình của tôi")} onChange={(event) => setName(event.target.value)} /></label>
          {current ? <>
            {current.kind === "text" && <>
              <label className="ed-field"><span className="ed-label">{t("Chữ")}</span><textarea className="ed-input" rows={2} value={current.text ?? ""} onChange={(event) => patch({ text: event.target.value }, "text")} /></label>
              {number(t("Cỡ chữ"), current.fontSize ?? 32, (fontSize) => patch({ fontSize, h: Math.round(fontSize * 1.3 * (current.text ?? "").split("\n").length) }, "size"), 8, 400)}
              <label className="ed-check"><input type="checkbox" checked={!!current.bold} onChange={(event) => patch({ bold: event.target.checked })} />{t("Chữ đậm")}</label>
            </>}
            {(current.kind === "rect" || current.kind === "ellipse" || current.kind === "text" || current.kind === "path") && <ColorField label={current.kind === "text" ? t("Màu chữ") : t("Màu tô")} theme={theme} value={current.fill ?? "none"} onChange={(fill) => { patch({ fill }, "fill"); if (current.kind !== "text" && current.kind !== "path") setLook({ ...look, fill }); }} />}
            {current.kind !== "text" && current.kind !== "image" && <>
              <ColorField label={t("Màu nét")} theme={theme} value={current.stroke ?? "none"} onChange={(stroke) => patch({ stroke, strokeWidth: current.strokeWidth || 4 }, "stroke")} />
              {number(t("Độ dày nét"), current.strokeWidth ?? 0, (strokeWidth) => patch({ strokeWidth }, "width"), 0, 80)}
            </>}
            {current.kind === "rect" && number(t("Bo góc"), current.radius ?? 0, (radius) => patch({ radius }, "radius"), 0, 400)}
            {current.kind !== "line" && number(t("Xoay (độ)"), current.rotate ?? 0, (rotate) => patch({ rotate }, "rotate"), -360, 360)}
            <div className="ed-row">
              <button type="button" className="ed-icon" aria-label={t("Đưa lên trên")} title={t("Đưa lên trên")} onClick={() => reorder(1)}><ArrowUp size={16} /></button>
              <button type="button" className="ed-icon" aria-label={t("Đưa xuống dưới")} title={t("Đưa xuống dưới")} onClick={() => reorder(-1)}><ArrowDown size={16} /></button>
              <button type="button" className="ed-icon" aria-label={t("Nhân đôi hình")} title={t("Nhân đôi")} onClick={() => add({ ...current, id: uid(), x: current.x + 20, y: current.y + 20 })}><Copy size={16} /></button>
              <button type="button" className="ed-icon" aria-label={t("Xoá hình")} title={t("Xoá")} onClick={drop}><Trash2 size={16} /></button>
            </div>
          </> : <>
            <ColorField label={t("Màu nét vẽ")} theme={theme} value={look.stroke} onChange={(stroke) => setLook({ ...look, stroke })} />
            {number(t("Độ dày nét"), look.strokeWidth, (strokeWidth) => setLook({ ...look, strokeWidth }), 1, 80)}
            <ColorField label={t("Nền bản vẽ")} theme={theme} value={design.bg ?? "none"} onChange={(bg) => commit({ ...design, bg }, "bg")} />
            <label className="ed-field"><span className="ed-label">{t("Khổ giấy")}</span>
              <select className="ed-input" value={`${design.w}x${design.h}`} onChange={(event) => { const [w, h] = event.target.value.split("x").map(Number); commit({ ...design, w, h }); }}>
                {!SIZES.some(([id]) => id === `${design.w}x${design.h}`) && <option value={`${design.w}x${design.h}`}>{design.w} x {design.h}</option>}
                {SIZES.map(([id, label]) => <option key={id} value={id}>{t(label)} ({id.replace("x", " x ")})</option>)}
              </select></label>
            <p className="ed-hint">{t("Màu chữ, màu nhấn và màu nền đi theo trang. Đổi giao diện trang thì bản vẽ đổi theo.")}</p>
          </>}
          <div className="ed-draw-end">
            {leaving && <div className="ed-ask"><p>{t("Bản vẽ chưa lưu.")}</p><button type="button" className="ed-btn ed-danger" onClick={onClose}>{t("Bỏ bản vẽ")}</button><button type="button" className="ed-btn" onClick={() => setLeaving(false)}>{t("Vẽ tiếp")}</button></div>}
            <button type="button" className="ed-btn ed-main" disabled={busy} onClick={save}>{busy && <Loader2 size={16} className="ed-spin" />}{t("Lưu bản vẽ")}</button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}

