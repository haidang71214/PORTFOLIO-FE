"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { ArrowDown, ArrowUp, BringToFront, Copy, EyeOff, GripVertical, SendToBack, Trash2 } from "@/components/site/icons";
import { blockType } from "../catalog";
import { CANVAS, canvasHeight, heightsOf, readingOrder } from "../layout";
import { BlockContent, PageFrame, placed } from "../PageView";
import type { Block, BlockPosition, CustomComponent, PageDoc, PortfolioData } from "../types";
import { useT } from "@/i18n";

export type Device = "desktop" | "phone";
export interface CanvasActions {
  select: (id: string) => void;
  move: (id: string, step: -1 | 1) => void;
  grab: (event: React.PointerEvent, block: Block) => void;
  copy: (id: string) => void;
  hide: (id: string) => void;
  remove: (id: string) => void;
  place: (id: string, pos: BlockPosition) => void;
  depth: (id: string, front: boolean) => void;
  measured: (heights: Record<string, number>) => void;
}

const SNAP = 7;
/** Thứ bấm được trong khối: nút lùi tiếp, câu hỏi gập mở, thanh trượt */
const CONTROL = "button, summary, input, select, textarea, label, video, audio, iframe, [role=button], [role=tab]";
/** Chỗ tự nghe kéo vuốt. Ở trang tự do, kéo tại đây là vuốt ảnh chứ không dời khối */
const SWIPES = ".pf-dragrow, .pf-flow, .pf-deck-card, .pf-turn-stage, .pfm-peek, .pfm-desk figure";

/** Vị trí gần thẳng hàng với khối khác hoặc giữa trang thì hút vào, kèm đường gióng */
function snap(pos: BlockPosition, others: BlockPosition[]) {
  const best = { x: SNAP, y: SNAP };
  const shift = { x: 0, y: 0 };
  const lines: { x?: number; y?: number } = {};
  const test = (axis: "x" | "y", mine: number[], theirs: number[]) => {
    for (const a of mine) for (const b of theirs) {
      const gap = b - a;
      if (Math.abs(gap) < best[axis]) {
        best[axis] = Math.abs(gap);
        shift[axis] = gap;
        lines[axis] = b;
      }
    }
  };
  test("x", [pos.x, pos.x + pos.w / 2, pos.x + pos.w], [0, CANVAS / 2, CANVAS, ...others.flatMap((other) => [other.x, other.x + other.w / 2, other.x + other.w])]);
  test("y", [pos.y, pos.y + pos.h], [0, ...others.flatMap((other) => [other.y, other.y + other.h])]);
  return { pos: { ...pos, x: Math.round(pos.x + shift.x), y: Math.max(0, Math.round(pos.y + shift.y)) }, lines };
}

export function Canvas({ doc, data, components, device, selected, dropAt, frameRef, actions }: {
  doc: PageDoc;
  data: PortfolioData;
  components: Record<string, CustomComponent>;
  device: Device;
  selected: string;
  dropAt: number | null;
  frameRef: RefObject<HTMLDivElement>;
  actions: CanvasActions;
}) {
  const t = useT();
  const pane = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [live, setLive] = useState<{ id: string; pos: BlockPosition; lines: { x?: number; y?: number } } | null>(null);
  const width = device === "phone" ? 390 : CANVAS;
  const free = doc.mode === "free" && device === "desktop";
  const visible = doc.blocks.filter((block) => !block.hidden);
  const shown = doc.mode === "free" ? readingOrder(visible) : visible;

  useLayoutEffect(() => {
    const element = pane.current;
    if (!element) return;
    const measure = () => setZoom(Math.min(1, (element.clientWidth - 24) / width));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);

  // Nội dung đổi thì khối cao thấp khác đi, chiều cao trang tự do phải theo kịp
  const report = useRef(actions.measured);
  useLayoutEffect(() => { report.current = actions.measured; });
  useEffect(() => {
    const frame = frameRef.current;
    if (!free || !frame) return;
    const observer = new ResizeObserver(() => report.current(heightsIn(frame)));
    frame.querySelectorAll("[data-block]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [free, frameRef, shown.length]);
  // Thêm, dời hay hiện lại khối có thể làm chồng nhau dù không khối nào đổi chiều cao
  useLayoutEffect(() => { if (free && frameRef.current) report.current(heightsIn(frameRef.current)); }, [free, frameRef, doc.blocks]);

  /** Khối vừa bị nhấn khi chưa chọn, kèm chỗ nhấn */
  const pressed = useRef<{ id: string; x: number; y: number } | null>(null);
  // Khối chưa chọn thì nội dung chưa nhận chuột. Cú bấm đầu vừa chọn khối vừa bấm luôn nút nằm dưới con trỏ
  const click = (event: React.MouseEvent<HTMLElement>, block: Block) => {
    event.stopPropagation();
    actions.select(block.id);
    const from = pressed.current;
    pressed.current = null;
    if (from?.id !== block.id || Math.hypot(event.clientX - from.x, event.clientY - from.y) > 4) return;
    const under = [...event.currentTarget.querySelectorAll<HTMLElement>(`.pf-block :is(${CONTROL})`)].filter((control) => {
      const box = control.getBoundingClientRect();
      return from.x >= box.left && from.x <= box.right && from.y >= box.top && from.y <= box.bottom
        && control.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    });
    under.at(-1)?.click();
  };

  const drag = (event: React.PointerEvent<HTMLElement>, block: Block, edge?: "left" | "right") => {
    if (!free || !block.pos || event.button !== 0) return;
    if (!edge && (event.target as HTMLElement).closest(`.pf-block :is(${CONTROL}, ${SWIPES})`)) return;
    event.preventDefault();
    event.stopPropagation();
    actions.select(block.id);
    const start = { x: event.clientX, y: event.clientY };
    const from = block.pos;
    const others = visible.filter((other) => other.id !== block.id && other.pos).map((other) => other.pos!);
    let now: BlockPosition | null = null;
    const move = (step: PointerEvent) => {
      const dx = (step.clientX - start.x) / zoom;
      const dy = (step.clientY - start.y) / zoom;
      if (!now && Math.hypot(dx, dy) < 4) return;
      if (edge) {
        const grow = edge === "right" ? dx : -dx;
        const w = Math.round(Math.min(1800, Math.max(160, from.w + grow)));
        now = { ...from, w, x: edge === "left" ? from.x + from.w - w : from.x };
        setLive({ id: block.id, pos: now, lines: {} });
        return;
      }
      const result = snap({ ...from, x: Math.min(CANVAS - 40, Math.max(40 - from.w, from.x + dx)), y: Math.max(0, from.y + dy) }, step.altKey ? [] : others);
      now = result.pos;
      setLive({ id: block.id, pos: result.pos, lines: result.lines });
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      setLive(null);
      if (now) actions.place(block.id, now);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  const tools = (block: Block, index: number) => (
    <div className="ed-tools" style={{ zoom: 1 / zoom }} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()}>
      {free ? <>
        <button type="button" aria-label={t("Đưa lên trên")} title={t("Đưa lên trên")} onClick={() => actions.depth(block.id, true)}><BringToFront size={16} /></button>
        <button type="button" aria-label={t("Đưa xuống dưới")} title={t("Đưa xuống dưới")} onClick={() => actions.depth(block.id, false)}><SendToBack size={16} /></button>
      </> : doc.mode !== "free" && <>
        <button type="button" className="ed-grab" aria-label={t("Kéo để đổi chỗ")} title={t("Kéo để đổi chỗ")} onPointerDown={(event) => actions.grab(event, block)}><GripVertical size={16} /></button>
        <button type="button" aria-label={t("Lên một chỗ")} title={t("Lên một chỗ")} disabled={index === 0} onClick={() => actions.move(block.id, -1)}><ArrowUp size={16} /></button>
        <button type="button" aria-label={t("Xuống một chỗ")} title={t("Xuống một chỗ")} disabled={index === shown.length - 1} onClick={() => actions.move(block.id, 1)}><ArrowDown size={16} /></button>
      </>}
      <button type="button" aria-label={t("Nhân đôi")} title={t("Nhân đôi")} onClick={() => actions.copy(block.id)}><Copy size={16} /></button>
      <button type="button" aria-label={t("Ẩn khối")} title={t("Ẩn khối")} onClick={() => actions.hide(block.id)}><EyeOff size={16} /></button>
      <button type="button" aria-label={t("Xoá khối")} title={t("Xoá khối")} onClick={() => actions.remove(block.id)}><Trash2 size={16} /></button>
    </div>
  );

  const view = (block: Block, index: number) => {
    const moving = live?.id === block.id;
    const style: CSSProperties | undefined = free ? placed(moving ? { ...block, pos: live.pos } : block) : undefined;
    const on = selected === block.id;
    return (
      <div key={block.id} data-block={block.id} className={`ed-block ${on ? "is-on" : ""} ${moving ? "is-moving" : ""}`} style={style}
        onPointerDownCapture={(event) => { pressed.current = on ? null : { id: block.id, x: event.clientX, y: event.clientY }; }} onClick={(event) => click(event, block)} onPointerDown={(event) => drag(event, block)}>
        <button type="button" className="ed-pick" aria-pressed={on} aria-label={t("Sửa khối {}", t(blockType(block.type)?.name ?? ""))} />
        {/* Đang ghép trang thì link không dẫn đi đâu, để khỏi mất chỗ đang sửa */}
        <div className={`pf-block pf-t-${block.type}`} inert={!on} onDragStart={(event) => event.preventDefault()} onSubmit={(event) => event.preventDefault()}
          onClickCapture={(event) => { if ((event.target as HTMLElement).closest("a[href]")) event.preventDefault(); }}><BlockContent block={block} mode="edit" /></div>
        {on && !moving && tools(block, index)}
        {on && free && <><i className="ed-edge ed-edge-l" onPointerDown={(event) => drag(event, block, "left")} /><i className="ed-edge ed-edge-r" onPointerDown={(event) => drag(event, block, "right")} /></>}
        {dropAt === index && <span className="ed-drop" />}
        {dropAt === shown.length && index === shown.length - 1 && <span className="ed-drop is-end" />}
      </div>
    );
  };

  return (
    <div ref={pane} className={`ed-pane ed-on-${device}`} onClick={() => actions.select("")}>
      <div ref={frameRef} className="ed-frame" style={{ width, zoom, ...(free && { minHeight: canvasHeight(visible) + 160 }) }}>
        <PageFrame theme={doc.theme} data={data} components={components} blocks={shown} mode="edit">
          {free ? (
            <div className="pf-canvas" style={{ height: Math.max(canvasHeight(visible), live ? live.pos.y + live.pos.h : 0) + 160 }}>
              {shown.map(view)}
              {live?.lines.x !== undefined && <span className="ed-line-x" style={{ left: live.lines.x }} />}
              {live?.lines.y !== undefined && <span className="ed-line-y" style={{ top: live.lines.y }} />}
            </div>
          ) : shown.map(view)}
          {!shown.length && <div className={`ed-blank ${dropAt !== null ? "is-over" : ""}`}><p>{t("Trang đang trống.")}</p><p>{t("Bấm hoặc kéo một khối ở bảng bên trái vào đây.")}</p></div>}
        </PageFrame>
      </div>
    </div>
  );
}

/** Chiều cao từng khối, tính trên khổ trang chứ không phải cỡ đang thu nhỏ */
export const heightsIn = (frame: HTMLElement) => heightsOf(frame.querySelectorAll<HTMLElement>("[data-block]"), (element) => element.dataset.block);
