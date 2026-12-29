"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Check, List, X } from "lucide-react";
import { BlockContent, PageFrame } from "../PageView";
import type { PublicPage } from "../types";
import { portfolioFonts } from "../fonts";
import { HOUSE_FOOT, ROAD, TOWN_H, layoutTown, type Place } from "./places";
import { TILE, TILES } from "./townTiles";
import type { Locale } from "@/i18n/core";
import { pageTranslate } from "@/i18n/page-words";
import "./town.css";

const SPEED = 460;
const HERO_H = 254;
/** Mỗi tranh là một hàng 8 dáng đi, dáng thứ tư là lúc đứng */
const WALKERS = [["be-trai", "Bạn nam"], ["be-gai", "Bạn nữ"]] as const;
const WALKER_KEY = "dao-pho-nhan-vat";
/** Đứng cách cửa chừng này thì vào được */
const REACH = 190;
const KEYS: Record<string, [number, number]> = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function Town({ page, lang, back }: { page: PublicPage; lang: Locale; back: string }) {
  const t = useMemo(() => pageTranslate(lang), [lang]);
  const { doc, data } = page;
  const { places, props, width } = useMemo(() => layoutTown(doc, data, t), [doc, data, t]);
  const [open, setOpen] = useState<Place | null>(null);
  const [near, setNear] = useState<Place | null>(null);
  const [visited, setVisited] = useState<string[]>([]);
  const [listed, setListed] = useState(false);
  const [moved, setMoved] = useState(false);
  const [walker, setWalker] = useState<string>(WALKERS[0][0]);
  useEffect(() => {
    try { setWalker((old) => WALKERS.find(([id]) => id === localStorage.getItem(WALKER_KEY))?.[0] ?? old); } catch { /* Không đọc được thì dùng bạn đầu tiên */ }
  }, []);
  const pickWalker = (id: string) => {
    setWalker(id);
    try { localStorage.setItem(WALKER_KEY, id); } catch { /* Chỉ nhớ trong lần này */ }
  };
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const me = useRef({ x: 300, y: 822, cam: 0, face: 1, held: [0, 0] as [number, number], goal: null as null | { x: number; y: number; place?: Place }, wake: () => {} });

  const enter = useCallback((place: Place) => {
    setVisited((old) => old.includes(place.id) ? old : [...old, place.id]);
    setListed(false);
    setOpen(place);
  }, []);

  // Vòng chạy chỉ quay khi có người đi hoặc khung nhìn còn đang trượt
  useEffect(() => {
    const root = stage.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layers = Array.from(root.querySelectorAll<HTMLElement>("[data-far]"));
    const self = me.current;
    let [frame, last, scale, view, nearId] = [0, 0, 1, 0, ""];
    const measure = () => {
      const { clientWidth: w, clientHeight: h } = root;
      // Màn dọc thì phố nhỏ lại một chút để thấy được nhiều hơn, trời lấp phần trên
      scale = Math.max((h / TOWN_H) * 0.7, Math.min(h / TOWN_H, w / 900));
      view = w / scale;
      root.style.setProperty("--zoom", String(scale));
      self.wake();
    };
    const draw = (walking: boolean) => {
      const limit = Math.max(0, width - view);
      for (const layer of layers) layer.style.transform = `translate3d(${(-Math.min(self.cam, limit) * Number(layer.dataset.far)).toFixed(1)}px, 0, 0)`;
      const size = 0.88 + ((self.y - ROAD[0]) / (ROAD[1] - ROAD[0])) * 0.22;
      const man = hero.current!;
      man.style.transform = `translate3d(${self.x.toFixed(1)}px, ${self.y.toFixed(1)}px, 0) scale(${(size * self.face).toFixed(3)}, ${size.toFixed(3)})`;
      man.toggleAttribute("data-walking", walking && !calm);
      const close = places.find((place) => Math.abs(place.x - self.x) < REACH) ?? null;
      if ((close?.id ?? "") !== nearId) { nearId = close?.id ?? ""; setNear(close); }
    };
    const step = (now: number) => {
      const past = Math.min(now - last, 50) / 1000;
      last = now;
      let [dx, dy] = self.held;
      const { goal } = self;
      if (!dx && !dy && goal) {
        const [gx, gy] = [goal.x - self.x, goal.y - self.y];
        const far = Math.hypot(gx, gy);
        if (far < 8 || calm) {
          [self.x, self.y, self.goal] = [goal.x, goal.y, null];
          if (goal.place) enter(goal.place);
        } else [dx, dy] = [gx / far, gy / far];
      } else if (dx || dy) self.goal = null;
      const walking = !!(dx || dy);
      if (walking) {
        // Chỗ cần tới ở rất xa thì chạy nhanh hơn, khỏi phải chờ
        const haste = self.goal ? clamp(Math.abs(self.goal.x - self.x) / 700, 1, 4) : 1;
        self.x = clamp(self.x + dx * SPEED * haste * past, 90, width - 90);
        self.y = clamp(self.y + dy * SPEED * 0.6 * past, ...ROAD);
        if (Math.abs(dx) > 0.1) self.face = Math.sign(dx);
      }
      const aim = clamp(self.x - view / 2 + self.face * Math.min(110, view * 0.12), 0, Math.max(0, width - view));
      self.cam += calm ? aim - self.cam : (aim - self.cam) * (1 - Math.exp(-past * 5));
      draw(walking);
      frame = walking || self.goal || Math.abs(aim - self.cam) > 0.5 ? requestAnimationFrame(step) : 0;
    };
    self.wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); self.wake = () => {}; };
  }, [places, width, enter]);

  const hold = (x: number, y: number) => { me.current.held = [x, y]; if (x || y) setMoved(true); me.current.wake(); };
  const goTo = (goal: { x: number; y: number; place?: Place }) => { me.current.held = [0, 0]; me.current.goal = goal; setMoved(true); setListed(false); me.current.wake(); };
  const visit = (place: Place) => goTo({ x: place.x + (me.current.x < place.x ? -60 : 60), y: ROAD[0] + 14, place });

  const busy = !!open;
  // Đổi chỗ đang đứng gần thì phím đang giữ vẫn còn nguyên
  const door = useRef(near);
  useEffect(() => { door.current = near; }, [near]);
  useEffect(() => {
    if (busy) return;
    const down = new Set<string>();
    const apply = () => {
      const [x, y] = [...down].reduce(([a, b], key) => [a + KEYS[key][0], b + KEYS[key][1]], [0, 0]);
      hold(clamp(x, -1, 1), clamp(y, -1, 1));
    };
    const press = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (KEYS[key]) { event.preventDefault(); if (!down.has(key)) { down.add(key); apply(); } }
      else if ((key === "enter" || key === " ") && door.current && !(event.target as HTMLElement).closest("button, a")) { event.preventDefault(); enter(door.current); }
    };
    const lift = (event: KeyboardEvent) => { if (down.delete(event.key.toLowerCase())) apply(); };
    const stop = () => { if (down.size) { down.clear(); apply(); } };
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", lift);
    window.addEventListener("blur", stop);
    return () => {
      stop();
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", lift);
      window.removeEventListener("blur", stop);
    };
  }, [busy, enter]);

  useEffect(() => {
    const element = dialog.current!;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  const walkTo = (event: React.PointerEvent) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest("button, a")) return;
    const box = world.current!.getBoundingClientRect();
    const zoom = box.height / TOWN_H;
    goTo({ x: clamp((event.clientX - box.left) / zoom, 90, width - 90), y: clamp((event.clientY - box.top) / zoom, ...ROAD) });
  };
  const next = places[places.findIndex((place) => place.id === open?.id) + 1];
  const pad = (label: string, x: number, Icon: typeof ArrowLeft) => (
    <button type="button" aria-label={label} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); hold(x, 0); }} onPointerUp={() => hold(0, 0)} onPointerCancel={() => hold(0, 0)} onContextMenu={(event) => event.preventDefault()}><Icon size={26} /></button>
  );

  return (
    <main className={`tw ${portfolioFonts}`} lang={lang === "zh" ? "zh-Hans" : lang}>
      <div ref={stage} className="tw-stage" onPointerDown={walkTo}>
        <div className="tw-sky" />
        {/* eslint-disable @next/next/no-img-element */}
        <div className="tw-land" style={{ height: TOWN_H }}>
          {TILES.map(({ src, y, h, far }) => (
            <div key={src} data-far={far} className="tw-strip" style={{ top: y, height: h }}>
              {Array.from({ length: Math.ceil((width * far + 3200) / TILE) }, (_, index) => <img key={index} src={src} alt="" draggable={false} style={{ height: h, scale: index % 2 ? "-1 1" : undefined }} />)}
            </div>
          ))}
          <div ref={world} data-far={1} className="tw-world" style={{ width, height: TOWN_H }}>
            {props.map(({ id, src, x, y, w, h, flip, sway }) => <img key={id} src={src} alt="" loading="lazy" draggable={false} className={sway ? "is-swaying" : ""} style={{ left: x - w / 2, top: y - h, width: w, height: h, scale: flip ? "-1 1" : undefined, "--at": `${(x % 700) / -100}s` } as CSSProperties} />)}
            {places.map((place) => (
              <button key={place.id} type="button" className="tw-place" data-near={near?.id === place.id || undefined} style={{ left: place.x - place.w / 2, top: HOUSE_FOOT - place.h, width: place.w, height: place.h }} onClick={() => visit(place)} onKeyUp={(event) => { if (event.key === "Tab") goTo({ x: place.x - 60, y: ROAD[0] + 14 }); }}>
                <img src={place.src} alt="" draggable={false} className={place.sway ? "is-swaying" : ""} />
                <span className="tw-sign">{visited.includes(place.id) && <Check size={18} aria-label={t("Đã ghé")} />}{place.name}</span>
              </button>
            ))}
            <div ref={hero} className="tw-hero" style={{ height: HERO_H }}><span>{WALKERS.map(([id]) => <img key={id} src={`/art/pho-hoi-an/di-bo/${id}.webp`} alt="" draggable={false} hidden={id !== walker} />)}</span></div>
          </div>
        </div>
        {/* eslint-enable @next/next/no-img-element */}
      </div>

      <header className="tw-top">
        {/* Trang thường nằm ở bố cục khác nên tải lại cả trang */}
        <a href={back} className="tw-btn"><ArrowLeft size={18} />{t("Xem trang thường")}</a>
        <div className="tw-who" role="group" aria-label={t("Đi cùng ai")}>{WALKERS.map(([id, name]) => (
          <button key={id} type="button" aria-label={t(name)} aria-pressed={id === walker} onClick={() => pickWalker(id)} style={{ backgroundImage: `url(/art/pho-hoi-an/di-bo/${id}.webp)` }} />
        ))}</div>
        <button type="button" className="tw-btn" aria-expanded={listed} onClick={() => setListed(!listed)}><List size={18} />{t("Đã ghé {} trên {}", visited.length, places.length)}</button>
      </header>
      {listed && (
        <nav className="tw-list" aria-label={t("Các nơi trong phố")}>
          <ol>{places.map((place) => <li key={place.id}><button type="button" onClick={() => enter(place)}>{place.name}{visited.includes(place.id) && <Check size={16} aria-label={t("Đã ghé")} />}</button></li>)}</ol>
        </nav>
      )}
      {!moved && !listed && <div className="tw-hello"><h1>{t("Dạo phố cùng {}", data.owner.username)}</h1><p className="tw-keys">{t("Dùng phím mũi tên để đi, Enter để vào. Hoặc bấm vào nơi bạn muốn tới.")}</p><p className="tw-taps">{t("Chạm vào nơi bạn muốn tới, hoặc giữ nút mũi tên để đi.")}</p></div>}
      <div className="tw-pad">{pad(t("Đi sang trái"), -1, ArrowLeft)}{pad(t("Đi sang phải"), 1, ArrowRight)}</div>
      {near && !open && <button type="button" className="tw-btn tw-enter" onClick={() => enter(near)}>{t("Vào {}", near.name)}</button>}

      <dialog ref={dialog} className="tw-room" aria-label={open?.name} onClose={() => setOpen(null)} onClick={(event) => { if (event.target === event.currentTarget) setOpen(null); }}>
        {open && <>
          <div className="tw-room-top"><strong>{open.name}</strong><button type="button" className="tw-btn" onClick={() => setOpen(null)}><X size={18} />{t("Ra phố")}</button></div>
          <div className="tw-room-in">
            <PageFrame theme={doc.theme} data={data} components={doc.components} blocks={doc.blocks} mode="public">
              <div className={`pf-block pf-t-${open.block.type}`}><BlockContent key={open.id} block={open.block} mode="public" /></div>
            </PageFrame>
          </div>
          {next && <button type="button" className="tw-btn tw-next" onClick={() => { setOpen(null); visit(next); }}>{t("Đi tiếp tới {}", next.name)}<ArrowRight size={18} /></button>}
        </>}
      </dialog>
    </main>
  );
}
