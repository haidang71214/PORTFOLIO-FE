"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Eye, FlipHorizontal2, ImagePlus, Loader2, Pencil, Redo2, Trash2, Undo2 } from "@/components/site/icons";
import { toast } from "sonner";
import { useCreateComponentMutation, useUpdateComponentMutation } from "@/store/queries/builder";
import { ScenePicture } from "../blocks/base";
import { ShapeView } from "../blocks/custom";
import { ART_LIBRARY } from "../art";
import { PageFrame } from "../PageView";
import { BACKDROPS, EMPTY_SCENE, PART_SETS, SCENE_SIZES, backdropShape, partShape, partSrc, sceneFromArt } from "../parts";
import { SAMPLE_DATA } from "../sample";
import type { CustomComponent, Design, PageTheme, Shape } from "../types";
import { uid } from "../utils";
import { follow, useSteps } from "./drawing";
import { useImageUpload } from "./Fields";
import { Dialog } from "./PublishDialog";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

const MAX_PARTS = 60;
const IDLES = [["", "Đứng yên"], ["sway", "Đung đưa"], ["float", "Bồng bềnh"], ["breathe", "Nhịp thở"], ["ride", "Rung nhẹ"], ["drift", "Trôi ngang"]] as const;

const PART_NAMES = new Map(PART_SETS.flatMap(({ id, parts }) => parts.map(([file, name]) => [partSrc(id, file), name] as const)));
const nameOf = (shape: Shape) => PART_NAMES.get(shape.src ?? "") ?? (shape.depth === 0 ? "Nền" : "Mảnh tranh");

// Bản đồ chỗ đặc, chỗ trong của từng mảnh, để bấm trúng nét vẽ chứ không trúng khung chữ nhật
const masks = new Map<string, { data: Uint8ClampedArray; w: number; h: number } | null>();
function loadMask(src: string) {
  if (masks.has(src)) return;
  masks.set(src, null);
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.onload = () => {
    const scale = Math.min(1, 160 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(image.naturalWidth * scale)), height: Math.max(1, Math.round(image.naturalHeight * scale)) });
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    masks.set(src, { data: context.getImageData(0, 0, canvas.width, canvas.height).data, w: canvas.width, h: canvas.height });
  };
  image.src = src;
}
function hits(shape: Shape, x: number, y: number) {
  const turn = (-(shape.rotate ?? 0) * Math.PI) / 180;
  const [dx, dy] = [x - shape.x - shape.w / 2, y - shape.y - shape.h / 2];
  let u = (dx * Math.cos(turn) - dy * Math.sin(turn)) / shape.w + 0.5;
  const v = (dx * Math.sin(turn) + dy * Math.cos(turn)) / shape.h + 0.5;
  if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
  if (shape.flip) u = 1 - u;
  const mask = masks.get(shape.src ?? "");
  return !mask || mask.data[(Math.floor(v * mask.h) * mask.w + Math.min(mask.w - 1, Math.floor(u * mask.w))) * 4 + 3] > 40;
}

export function SceneMaker({ component, theme, onClose, onSaved }: { component: CustomComponent | null; theme: PageTheme; onClose: () => void; onSaved: (made: CustomComponent) => void }) {
  const t = useT();
  const [started, setStarted] = useState(!!component);
  const [name, setName] = useState(component?.name ?? "");
  const { design, commit, undo, redo, canUndo, canRedo } = useSteps(component?.design ?? EMPTY_SCENE);
  const [picked, setPicked] = useState("");
  const [live, setLive] = useState<Shape | null>(null);
  const [set, setSet] = useState(PART_SETS[0].id);
  const [ghost, setGhost] = useState<{ src: string; x: number; y: number } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const dragged = useRef(false);
  const { send, isLoading: uploading } = useImageUpload();
  const [create, creating] = useCreateComponentMutation();
  const [update, updating] = useUpdateComponentMutation();
  const current = design.items.find((item) => item.id === picked);
  const busy = creating.isLoading || updating.isLoading;

  useEffect(() => design.items.forEach(({ src }) => src && loadMask(src)), [design.items]);

  const setItems = (items: Shape[], tag?: string) => commit({ ...design, items }, tag);
  const patch = (change: Partial<Shape>, tag?: string) => setItems(design.items.map((item) => item.id === picked ? { ...item, ...change } : item), tag && `${picked}-${tag}`);
  const add = (shape: Shape) => {
    if (design.items.length >= MAX_PARTS) return void toast.error(t("Một cảnh có tối đa {} mảnh", MAX_PARTS));
    setItems([...design.items, shape]);
    setPicked(shape.id);
    setPlaying(false);
  };
  const setBackdrop = (src: string) => {
    const [first, ...rest] = design.items;
    const back = backdropShape(src, design);
    setItems(first?.depth === 0 ? [back, ...rest] : [back, ...design.items]);
    setPlaying(false);
  };
  const resizeScene = (w: number, h: number) => {
    // Nền phủ lại cả cảnh mới, các mảnh khác giữ chỗ so với giữa cảnh và chân cảnh
    commit({ ...design, w, h, items: design.items.map((item) => item.depth === 0 ? { ...item, x: 0, y: 0, w, h } : { ...item, x: Math.round(item.x + (w - design.w) / 2), y: Math.round(item.y + h - design.h) }) });
  };
  const drop = () => { setItems(design.items.filter((item) => item.id !== picked)); setPicked(""); };
  const reorder = (step: -1 | 1) => {
    const from = design.items.findIndex((item) => item.id === picked);
    if (!design.items[from + step]) return;
    const items = [...design.items];
    [items[from], items[from + step]] = [items[from + step], items[from]];
    setItems(items);
  };

  const keys = useRef<(event: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keys.current = (event) => {
      if ((event.target as HTMLElement).closest("input:not([type=range]), textarea, select")) return;
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && key === "z") { event.preventDefault(); if (event.shiftKey) redo(); else undo(); return; }
      if (!current || (event.target as HTMLElement).closest("input")) return;
      if (key === "delete" || key === "backspace") { event.preventDefault(); drop(); return; }
      const step = event.shiftKey ? 20 : 4;
      const way = { arrowup: [0, -step], arrowdown: [0, step], arrowleft: [-step, 0], arrowright: [step, 0] }[key];
      if (way) { event.preventDefault(); patch({ x: current.x + way[0], y: current.y + way[1] }, "nudge"); }
    };
  });
  useEffect(() => {
    const run = (event: KeyboardEvent) => keys.current(event);
    window.addEventListener("keydown", run);
    return () => window.removeEventListener("keydown", run);
  }, []);

  const point = (event: { clientX: number; clientY: number }): [number, number] => {
    const box = svg.current!.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * design.w, ((event.clientY - box.top) / box.height) * design.h];
  };
  const press = (event: React.PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    const from = point(event);
    // Nền không kéo được bằng tay, để bấm vào khoảng trống là bỏ chọn
    const shape = design.items.findLast((item) => item.depth !== 0 && hits(item, ...from));
    setPicked(shape?.id ?? "");
    if (!shape) return;
    let next = shape;
    follow((step) => { const [x, y] = point(step); next = { ...shape, x: Math.round(shape.x + x - from[0]), y: Math.round(shape.y + y - from[1]) }; setLive(next); },
      () => { setLive(null); if (next !== shape) setItems(design.items.map((item) => item.id === shape.id ? next : item)); });
  };
  const stretch = (event: React.PointerEvent, shape: Shape) => {
    event.preventDefault();
    event.stopPropagation();
    // Chân mảnh đứng yên trên mặt đất, phần còn lại lớn lên hoặc nhỏ đi
    const foot = [shape.x + shape.w / 2, shape.y + shape.h];
    const reach = (at: [number, number]) => Math.max(20, Math.hypot(at[0] - foot[0], at[1] - foot[1]));
    const start = reach(point(event));
    let next = shape;
    follow((step) => { next = scaled(shape, reach(point(step)) / start); setLive(next); },
      () => { setLive(null); setItems(design.items.map((item) => item.id === shape.id ? next : item)); });
  };
  const scaled = (shape: Shape, by: number): Shape => {
    const size = Math.min(design.w * 3 / shape.w, Math.max(24 / shape.w, by));
    const [w, h] = [Math.round(shape.w * size), Math.round(shape.h * size)];
    return { ...shape, w, h, x: Math.round(shape.x + (shape.w - w) / 2), y: Math.round(shape.y + shape.h - h) };
  };

  const grab = (event: React.PointerEvent, src: string, w: number, h: number) => {
    dragged.current = false;
    if (event.pointerType === "touch" || event.button !== 0) return;
    const [x, y] = [event.clientX, event.clientY];
    follow((step) => {
      if (!dragged.current && Math.hypot(step.clientX - x, step.clientY - y) < 6) return;
      dragged.current = true;
      setGhost({ src, x: step.clientX, y: step.clientY });
    }, (end) => {
      setGhost(null);
      const box = svg.current?.getBoundingClientRect();
      if (dragged.current && box && end.clientX > box.left && end.clientX < box.right && end.clientY > box.top && end.clientY < box.bottom) add(partShape(src, w, h, design, point(end)));
    });
  };

  const placeImage = async (chosen: File) => {
    const [src] = await send([chosen]);
    if (!src) return;
    const image = new Image();
    image.onload = () => {
      const size = Math.min(1, (design.w * 0.5) / image.naturalWidth, (design.h * 0.5) / image.naturalHeight);
      add(partShape(src, Math.round(image.naturalWidth * size), Math.round(image.naturalHeight * size), design));
    };
    image.onerror = () => toast.error(t("Chưa mở được ảnh này"));
    image.src = src;
  };

  const save = async () => {
    if (!design.items.length) return void toast.error(t("Cảnh đang trống. Đặt một mảnh vào rồi lưu nhé."));
    const body = { name: name.trim() || t("Cảnh của tôi"), design: { ...design, scene: true } };
    try {
      const made = component ? await update({ id: component.id, ...body }).unwrap() : await create(body).unwrap();
      toast.success(t("Đã lưu cảnh"));
      onSaved(made);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const close = () => canUndo && !leaving ? setLeaving(true) : onClose();
  const start = (from: Design) => { if (from.items.length) commit(from); setStarted(true); };

  const items = useMemo(() => design.items.map((item) => live?.id === item.id ? live : item), [design.items, live]);
  const box = live ?? current;
  const slider = (label: string, value: number, set: (value: number) => void, min: number, max: number, ends?: [string, string]) => (
    <label className="ed-field"><span className="ed-label">{label}</span>
      <input type="range" className="ed-range" min={min} max={max} value={value} onChange={(event) => set(Number(event.target.value))} />
      {ends && <span className="ed-ends"><span>{ends[0]}</span><span>{ends[1]}</span></span>}</label>
  );

  if (!started) return (
    <Dialog title={t("Ghép cảnh")} onClose={onClose} className="ed-dialog-full">
      <div className="ed-scene-start">
        <p>{t("Chọn một cảnh để sửa tiếp, hoặc bắt đầu từ khung trống. Mỗi mảnh trong cảnh đều kéo đi, đổi cỡ và lật được.")}</p>
        <ul>
          {BACKDROPS.map(({ art }) => (
            <li key={art}><button type="button" onClick={() => start(sceneFromArt(art))}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={art} alt="" /><strong>{t(ART_LIBRARY.find((item) => item.src === art)?.name ?? "Cảnh")}</strong>
            </button></li>
          ))}
          <li><button type="button" onClick={() => start(EMPTY_SCENE)}><span className="ed-scene-blank"><Pencil size={26} /></span><strong>{t("Khung trống")}</strong></button></li>
        </ul>
      </div>
    </Dialog>
  );

  return (
    <Dialog title={component ? t("Sửa cảnh") : t("Ghép cảnh")} onClose={close} className="ed-dialog-full">
      <div className="ed-draw ed-scene">
        <div className="ed-parts">
          <div className="ed-parts-tabs" role="tablist" aria-label={t("Bộ mảnh tranh")}>
            {PART_SETS.map((item) => <button key={item.id} type="button" role="tab" aria-selected={set === item.id} onClick={() => setSet(item.id)}>{t(item.name)}</button>)}
            <button type="button" role="tab" aria-selected={set === "nen"} onClick={() => setSet("nen")}>{t("Nền trời")}</button>
          </div>
          <div className={`ed-parts-list ${set === "nen" ? "is-back" : ""}`} role="tabpanel">
            {set === "nen" ? BACKDROPS.map(({ src }, index) => (
              <button key={src} type="button" aria-label={t("Đặt nền {}", index + 1)} onClick={() => setBackdrop(src)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" draggable={false} />
              </button>
            )) : PART_SETS.find((item) => item.id === set)!.parts.map(([id, label, w, h]) => (
              <button key={id} type="button" title={t(label)} aria-label={t("Đặt {} vào cảnh", t(label))} onPointerDown={(event) => grab(event, partSrc(set, id), w, h)} onClick={() => { if (!dragged.current) add(partShape(partSrc(set, id), w, h, design)); }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={partSrc(set, id)} alt="" loading="lazy" draggable={false} />
              </button>
            ))}
          </div>
        </div>
        <div className="ed-scene-mid">
          <div className="ed-row" role="toolbar" aria-label={t("Công cụ ghép cảnh")}>
            <button type="button" className="ed-icon" aria-label={t("Hoàn tác")} title={t("Hoàn tác")} disabled={!canUndo} onClick={undo}><Undo2 size={19} /></button>
            <button type="button" className="ed-icon" aria-label={t("Làm lại")} title={t("Làm lại")} disabled={!canRedo} onClick={redo}><Redo2 size={19} /></button>
            <button type="button" className="ed-btn" disabled={uploading} onClick={() => file.current?.click()}>{uploading ? <Loader2 size={16} className="ed-spin" /> : <ImagePlus size={16} />}{t("Ảnh của tôi")}</button>
            <button type="button" className="ed-btn" aria-pressed={playing} onClick={() => { setPlaying(!playing); setPicked(""); }}><Eye size={16} />{playing ? t("Sửa tiếp") : t("Xem chuyển động")}</button>
            <input ref={file} type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(event) => { const chosen = event.target.files?.[0]; event.target.value = ""; if (chosen) placeImage(chosen); }} />
          </div>
          <div className="ed-draw-stage">
            <PageFrame theme={theme} data={SAMPLE_DATA} blocks={[]} mode="edit" className="ed-draw-page">
              <div className="ed-scene-paper" style={{ aspectRatio: `${design.w} / ${design.h}`, maxWidth: `calc((100dvh - 250px) * ${design.w / design.h})` }}>
                {playing ? <ScenePicture design={design} /> : (
                  <svg ref={svg} viewBox={`0 0 ${design.w} ${design.h}`} className="ed-draw-svg is-select" role="application" aria-label={t("Khung cảnh")} onPointerDown={press}>
                    {items.map((item) => <ShapeView key={item.id} shape={item} />)}
                    {box && picked === box.id && (
                      <g transform={box.rotate ? `rotate(${box.rotate} ${box.x + box.w / 2} ${box.y + box.h / 2})` : undefined}>
                        <rect x={box.x} y={box.y} width={box.w} height={box.h} className="ed-draw-box" />
                        {box.depth !== 0 && <>
                          <circle cx={box.x + box.w} cy={box.y} r={design.w / 90} className="ed-draw-handle" />
                          <circle cx={box.x + box.w} cy={box.y} r={design.w / 26} fill="transparent" className="ed-scene-grip" onPointerDown={(event) => stretch(event, box)} />
                        </>}
                      </g>
                    )}
                  </svg>
                )}
                {!design.items.length && <p className="ed-scene-empty">{t("Chọn nền trời, rồi kéo cây, nhà, nhân vật vào đây.")}</p>}
              </div>
            </PageFrame>
          </div>
        </div>
        <div className="ed-draw-side">
          {current ? <>
            <h3 className="ed-label">{t(nameOf(current))}</h3>
            {current.depth !== 0 && <>
              {slider(t("Cỡ"), Math.round((current.w / design.w) * 100), (value) => patch(scaled(current, (value * design.w) / 100 / current.w), "size"), 2, 150)}
              {slider(t("Xoay"), current.rotate ?? 0, (rotate) => patch({ rotate }, "rotate"), -180, 180)}
              {slider(t("Chiều sâu"), Math.round((current.depth ?? 0.5) * 100), (value) => patch({ depth: value / 100 }, "depth"), 5, 100, [t("Xa"), t("Gần")])}
            </>}
            <div className="ed-field" role="group" aria-label={t("Chuyển động")}><span className="ed-label">{t("Chuyển động")}</span>
              <div className="ed-chips">{IDLES.map(([id, label]) => <button key={id} type="button" aria-pressed={(current.idle ?? "") === id} onClick={() => patch({ idle: id || undefined })}>{t(label)}</button>)}</div></div>
            <div className="ed-row">
              <button type="button" className="ed-icon" aria-label={t("Lật ngang")} title={t("Lật ngang")} aria-pressed={!!current.flip} onClick={() => patch({ flip: !current.flip })}><FlipHorizontal2 size={16} /></button>
              <button type="button" className="ed-icon" aria-label={t("Đưa lên trên")} title={t("Đưa lên trên")} onClick={() => reorder(1)}><ArrowUp size={16} /></button>
              <button type="button" className="ed-icon" aria-label={t("Đưa xuống dưới")} title={t("Đưa xuống dưới")} onClick={() => reorder(-1)}><ArrowDown size={16} /></button>
              <button type="button" className="ed-icon" aria-label={t("Nhân đôi mảnh")} title={t("Nhân đôi")} onClick={() => add({ ...current, id: uid(), x: current.x + 40, y: current.y + 16 })}><Copy size={16} /></button>
              <button type="button" className="ed-icon" aria-label={t("Xoá mảnh")} title={t("Xoá")} onClick={drop}><Trash2 size={16} /></button>
            </div>
            <button type="button" className="ed-btn" onClick={() => setPicked("")}>{t("Xem tất cả mảnh")}</button>
          </> : <>
            <label className="ed-field"><span className="ed-label">{t("Tên")}</span><input className="ed-input" value={name} maxLength={80} placeholder={t("Cảnh của tôi")} onChange={(event) => setName(event.target.value)} /></label>
            <label className="ed-field"><span className="ed-label">{t("Khổ cảnh")}</span>
              <select className="ed-input" value={`${design.w}x${design.h}`} onChange={(event) => { const [w, h] = event.target.value.split("x").map(Number); resizeScene(w, h); }}>
                {!SCENE_SIZES.some(([id]) => id === `${design.w}x${design.h}`) && <option value={`${design.w}x${design.h}`}>{design.w} x {design.h}</option>}
                {SCENE_SIZES.map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
              </select></label>
            {design.items.length > 0 && <div className="ed-field"><span className="ed-label">{t("Các mảnh, từ gần tới xa")}</span>
              <ul className="ed-scene-list">{design.items.toReversed().map((item) => (
                <li key={item.id}><button type="button" onClick={() => { setPicked(item.id); setPlaying(false); }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.src} alt="" loading="lazy" />{t(nameOf(item))}
                </button></li>
              ))}</ul></div>}
          </>}
          <div className="ed-draw-end">
            {leaving && <div className="ed-ask"><p>{t("Cảnh chưa lưu.")}</p><button type="button" className="ed-btn ed-danger" onClick={onClose}>{t("Bỏ cảnh")}</button><button type="button" className="ed-btn" onClick={() => setLeaving(false)}>{t("Ghép tiếp")}</button></div>}
            <button type="button" className="ed-btn ed-main" disabled={busy} onClick={save}>{busy && <Loader2 size={16} className="ed-spin" />}{t("Lưu cảnh")}</button>
          </div>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {ghost && <img src={ghost.src} alt="" className="ed-scene-ghost" style={{ transform: `translate(${ghost.x}px, ${ghost.y}px) translate(-50%, -50%)` }} />}
    </Dialog>
  );
}
