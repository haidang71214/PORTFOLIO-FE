"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, CloudOff, Eye, Layers, LayoutGrid, LifeBuoy, Loader2, Monitor, Palette, PenTool, Redo2, Smartphone, Undo2, X } from "@/components/site/icons";
import { toast } from "sonner";
import { useGetMyComponentsQuery } from "@/store/queries/builder";
import { blockType, fieldsOf } from "../catalog";
import { CANVAS, canvasHeight, settle, toFree, toGuided } from "../layout";
import { PageView } from "../PageView";
import { PROFESSIONS, firstProps, newBlock, starterBlocks } from "../professions";
import { BLOCK_WORDS, TEMPLATE_WORDS } from "../phrases";
import { emptyBlocks, sampleBlocks } from "../review";
import { sectionBlocks, type Section } from "../sections";
import { docFrom, localTemplate, templateWords, type PageTemplate } from "../templates";
import type { Block, EditorPage, PageDoc, PageTheme, PortfolioData } from "../types";
import { uid } from "../utils";
import { Canvas, heightsIn, type CanvasActions, type Device } from "./Canvas";
import { CatalogPanel, type Picked } from "./CatalogPanel";
import { GuideDock, OwnerForm, ProfessionPicker, type GuideStep, type Owner } from "./Guide";
import { Inspector } from "./Inspector";
import { LayersPanel } from "./LayersPanel";
import { MinePanel } from "./MinePanel";
import { Dialog, PublishDialog } from "./PublishDialog";
import { ThemePanel } from "./ThemePanel";
import { Tour, type TourStep } from "./Tour";
import { useEditor } from "./useEditor";
import { retranslate, translateAll, useLocale, useT, useTranslator, type Locale } from "@/i18n";
import { pageLang } from "../theme";
import LanguagePicker from "@/components/LanguagePicker";
import ThemeToggle from "@/Provider/ThemeToggle";

type Panel = "add" | "layers" | "theme" | "mine";
const PANELS = [["add", "Thêm khối", LayoutGrid], ["layers", "Các khối", Layers], ["theme", "Giao diện", Palette], ["mine", "Của tôi", PenTool]] as const;
const FULL_WIDTH = new Set(["hero", "menu", "footer", "cta", "divider", "showreel"]);

interface GuideMemory { on: boolean; skipped?: boolean; changed?: boolean; phone?: boolean; copied?: boolean }
const guideKey = (slug: string) => `portfolio-guide-${slug}`;
function readGuide(slug: string): GuideMemory {
  try {
    return JSON.parse(localStorage.getItem(guideKey(slug)) ?? "") as GuideMemory;
  } catch {
    return { on: false };
  }
}

export function Editor({ page, data: profile, template, focus, onTemplateDone, onDataChange }: { /** Khối cần mở ngay, khi đi từ danh sách việc còn thiếu */ focus?: string; page: EditorPage; data: PortfolioData; /** Mẫu người dùng vừa chọn trong kho mẫu */ template?: PageTemplate; onTemplateDone: () => void; onDataChange: () => void }) {
  const t = useT();
  const editor = useEditor(page);
  const { doc, change, patchBlock, undo, redo } = editor;
  const [panel, setPanel] = useState<Panel | null>(() => window.innerWidth < 900 ? null : "add");
  const [device, setDeviceNow] = useState<Device>(() => window.innerWidth < 600 ? "phone" : "desktop");
  const [selected, setSelected] = useState(() => doc.blocks.some((block) => block.id === focus) ? focus ?? "" : "");
  const [preview, setPreview] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [ownerDraft, setOwnerDraft] = useState<Partial<Owner>>({});
  const [firstSlug] = useState(page.slug);
  const [guide, setGuideNow] = useState<GuideMemory>(() => readGuide(page.slug));
  /** Bước đang được chỉ, bỏ trống là chưa bấm Hướng dẫn */
  const [tour, setTour] = useState("");
  const [tourFromStart, setTourFromStart] = useState(false);
  const locale = useLocale();
  const [picking, setPicking] = useState(!template && !doc.blocks.length && !page.publishedAt && !guide.skipped);
  const [drag, setDrag] = useState<{ label: string; x: number; y: number; at: number | null } | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const wasDragged = useRef(false);
  const { data: mine = [] } = useGetMyComponentsQuery();
  const components = useMemo(() => Object.fromEntries(mine.map((item) => [item.id, item])), [mine]);
  const data = useMemo(() => ({ ...profile, owner: { ...profile.owner, ...ownerDraft } }), [profile, ownerDraft]);
  const current = doc.blocks.find((block) => block.id === selected);
  const free = doc.mode === "free";
  // Trang trống thì theo ngôn ngữ đang dùng, trang đã có khối thì giữ ngôn ngữ của nó
  const lang = doc.theme.lang || doc.blocks.length ? pageLang(doc.theme) : locale;
  const inPage = useTranslator(lang);
  const namesOf = (blocks: Block[]) => [...new Set(blocks.map((block) => t(blockType(block.type)?.name ?? "")))];
  const pageTheme = useMemo(() => ({ ...doc.theme, lang }), [doc.theme, lang]);
  const fresh = (type: string, variant?: string) => translateAll(newBlock(type, variant, firstProps(type, doc.theme.profession)), inPage);

  const setGuide = useCallback((patch: Partial<GuideMemory>) => setGuideNow((old) => {
    const next = { ...old, ...patch };
    localStorage.setItem(guideKey(firstSlug), JSON.stringify(next));
    return next;
  }), [firstSlug]);
  const setDevice = (next: Device) => {
    setDeviceNow(next);
    if (next === "phone") setGuide({ phone: true });
  };

  useEffect(() => {
    if (!focus) return;
    // Ảnh và phông tải xong làm trang dài ra, nên canh lại vài lần, trừ khi người dùng đã tự cuộn
    const jump = () => frame.current?.querySelector(`[data-block="${CSS.escape(focus)}"]`)?.scrollIntoView({ block: "start" });
    const timers = [0, 300, 900, 1800].map((wait) => window.setTimeout(jump, wait));
    const stop = () => timers.forEach((timer) => window.clearTimeout(timer));
    const events = ["wheel", "touchstart", "pointerdown", "keydown"];
    events.forEach((name) => window.addEventListener(name, stop, { once: true, passive: true }));
    return () => {
      stop();
      events.forEach((name) => window.removeEventListener(name, stop));
    };
  }, [focus]);

  // Màn hình nhỏ chỉ đủ chỗ cho một bảng, mở bảng này thì phải cất bảng kia
  const openPanel = (id: Panel) => {
    if (window.innerWidth < 900) setSelected("");
    setPanel(panel === id ? null : id);
  };

  // ── Thay đổi trang ────────────────────────────────────────────────
  const insert = useCallback((added: Block | Block[], at?: number) => {
    const all = [added].flat();
    change((start) => all.reduce((now, block, index) => {
      const blocks = [...now.blocks];
      // Khối mới nằm trước chân trang, trừ khi người dùng chỉ rõ chỗ
      const last = blocks.at(-1)?.type === "footer" && block.type !== "footer" ? blocks.length - 1 : blocks.length;
      const placedBlock = now.mode === "free" && !block.pos
        ? { ...block, pos: { x: 0, y: canvasHeight(blocks), w: CANVAS, h: 320, z: Math.min(blocks.length + 1, 999) } }
        : block;
      blocks.splice(block.type === "menu" && at === undefined ? 0 : at === undefined ? last : at + index, 0, placedBlock);
      return { ...now, theme: { ...now.theme, lang }, blocks };
    }, start));
    const [block] = all;
    setSelected(block.id);
    setGuide({ changed: true });
    requestAnimationFrame(() => frame.current?.querySelector(`[data-block="${block.id}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" }));
  }, [change, lang, setGuide]);

  const add = (picked: Picked) => {
    if (wasDragged.current) return;
    if (doc.blocks.length >= 80) return void toast.error(t("Trang có tối đa 80 khối"));
    insert(fresh(picked.type, picked.variant));
    if (window.innerWidth < 900) setPanel(null);
  };
  const addSection = (section: Section) => {
    if (doc.blocks.length + section.at.length > 80) return void toast.error(t("Trang có tối đa 80 khối"));
    insert(sectionBlocks(localTemplate(section.template, lang, inPage), section.at));
    toast(t("Đã thêm {} khối", section.at.length), { action: { label: t("Hoàn tác"), onClick: undo } });
    if (window.innerWidth < 900) setPanel(null);
  };
  const remove = useCallback((id: string) => {
    change((now) => ({ ...now, blocks: now.blocks.filter((block) => block.id !== id) }));
    setSelected("");
    toast(t("Đã xoá khối"), { action: { label: t("Hoàn tác"), onClick: undo } });
  }, [change, undo, t]);
  const move = useCallback((id: string, step: -1 | 1) => change((now) => {
    const blocks = [...now.blocks];
    const from = blocks.findIndex((block) => block.id === id);
    let to = from + step;
    while (blocks[to]?.hidden) to += step;
    if (!blocks[to]) return now;
    const [block] = blocks.splice(from, 1);
    blocks.splice(to, 0, block);
    return { ...now, blocks };
  }), [change]);
  const copy = useCallback((id: string) => {
    const from = doc.blocks.findIndex((block) => block.id === id);
    if (from < 0 || doc.blocks.length >= 80) return;
    const source = structuredClone(doc.blocks[from]);
    insert({ ...source, id: uid(), ...(source.pos && { pos: { ...source.pos, y: source.pos.y + source.pos.h } }) }, from + 1);
  }, [doc.blocks, insert]);
  const hide = useCallback((id: string) => patchBlock(id, (block) => ({ ...block, hidden: !block.hidden })), [patchBlock]);
  const setTheme = (patch: PageTheme, tag?: string) => change((now) => ({ ...now, theme: { ...now.theme, ...patch } }), tag);
  const setLang = async (next: Locale) => {
    // Câu ví dụ còn nguyên thì đổi theo, câu người dùng đã sửa thì giữ
    const blocks = await retranslate(doc.blocks, lang, next, TEMPLATE_WORDS, BLOCK_WORDS);
    change((now) => ({ ...now, theme: { ...now.theme, lang: next }, blocks: now.blocks.map((block) => blocks.find((item) => item.id === block.id) ?? block) }));
  };
  const order = (ids: string[], tag?: string) => change((now) => ({ ...now, blocks: ids.map((id) => now.blocks.find((block) => block.id === id)!) }), tag);

  // ── Kéo khối từ danh mục, hoặc kéo khối đang có sang chỗ khác ─────
  const startDrag = (event: React.PointerEvent, label: string, drop: (at: number, point: { x: number; y: number }) => void) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const start = { x: event.clientX, y: event.clientY };
    let at: number | null = null;
    let active = false;
    const box = () => frame.current?.parentElement?.getBoundingClientRect();
    const onMove = (step: PointerEvent) => {
      if (!active && Math.hypot(step.clientX - start.x, step.clientY - start.y) < 6) return;
      active = true;
      const pane = box();
      const inside = !!pane && step.clientX > pane.left && step.clientX < pane.right && step.clientY > pane.top && step.clientY < pane.bottom;
      if (inside) {
        const edge = step.clientY < pane.top + 60 ? -14 : step.clientY > pane.bottom - 60 ? 14 : 0;
        if (edge) frame.current?.parentElement?.scrollBy(0, edge);
        const rows = [...frame.current!.querySelectorAll("[data-block]")].map((element) => element.getBoundingClientRect());
        const index = rows.findIndex((row) => step.clientY < row.top + row.height / 2);
        at = index < 0 ? rows.length : index;
      } else at = null;
      setDrag({ label, x: step.clientX, y: step.clientY, at });
    };
    const finish = (step: PointerEvent) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      setDrag(null);
      if (!active) return;
      // Nhả chuột ngay trên thẻ vừa kéo thì trình duyệt vẫn bắn click, bỏ qua lần đó
      wasDragged.current = true;
      setTimeout(() => { wasDragged.current = false; }, 0);
      if (at !== null && step.type === "pointerup") drop(at, { x: step.clientX, y: step.clientY });
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  };
  /** Thứ tự trên khung chỉ tính khối đang hiện, đổi sang thứ tự trong trang */
  const realIndex = (blocks: Block[], shownIndex: number) => {
    const target = blocks.filter((block) => !block.hidden)[shownIndex];
    return target ? blocks.indexOf(target) : blocks.length;
  };
  const grabNew = (event: React.PointerEvent, picked: Picked, label: string) => startDrag(event, label, (at, point) => {
    const block = fresh(picked.type, picked.variant);
    if (!free) return insert(block, realIndex(doc.blocks, at));
    const box = frame.current!.getBoundingClientRect();
    const zoom = box.width / CANVAS;
    const w = FULL_WIDTH.has(block.type) ? CANVAS : 600;
    const x = Math.round(Math.min(CANVAS - w, Math.max(0, (point.x - box.left) / zoom - w / 2)));
    insert({ ...block, pos: { x, y: Math.max(0, Math.round((point.y - box.top) / zoom - 40)), w, h: 320, z: Math.min(doc.blocks.length + 1, 999) } });
  });

  const actions: CanvasActions = {
    select: setSelected, move, copy, hide, remove,
    grab: (event, block) => startDrag(event, t(blockType(block.type)?.name ?? "Khối"), (at) => change((now) => {
      const target = realIndex(now.blocks, at);
      const from = now.blocks.findIndex((item) => item.id === block.id);
      const blocks = now.blocks.filter((item) => item.id !== block.id);
      blocks.splice(target > from ? target - 1 : target, 0, block);
      return { ...now, blocks };
    })),
    place: (id, pos) => patchBlock(id, (block) => ({ ...block, pos })),
    depth: (id, front) => change((now) => {
      const sorted = [...now.blocks].sort((a, b) => (a.pos?.z ?? 0) - (b.pos?.z ?? 0)).map((block) => block.id).filter((item) => item !== id);
      if (front) sorted.push(id); else sorted.unshift(id);
      return { ...now, blocks: now.blocks.map((block) => block.pos ? { ...block, pos: { ...block.pos, z: sorted.indexOf(block.id) + 1 } } : block) };
    }),
    measured: (heights) => change((now) => {
      const blocks = settle(now.blocks, heights);
      return blocks === now.blocks ? now : { ...now, blocks };
    }, "measure"),
  };

  const switchMode = (next: PageDoc["mode"]) => {
    if (next === (doc.mode ?? "guided")) return;
    if (next === "guided") return change(toGuided);
    // Phải đo trên khổ máy tính thì trang tự do mới giống hệt trang đang thấy
    setDeviceNow("desktop");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const heights = frame.current ? heightsIn(frame.current) : {};
      change((now) => toFree(now, heights));
    }));
  };

  // ── Phím tắt ──────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, dialog, [contenteditable]")) return;
      const command = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (command && key === "z") { event.preventDefault(); if (event.shiftKey) redo(); else undo(); return; }
      if (command && key === "y") { event.preventDefault(); redo(); return; }
      if (key === "escape") return setSelected("");
      if (!selected || preview) return;
      if (command && key === "d") { event.preventDefault(); copy(selected); return; }
      if (key === "delete" || key === "backspace") { event.preventDefault(); remove(selected); return; }
      const step = event.shiftKey ? 10 : 1;
      const way = { arrowup: [0, -step], arrowdown: [0, step], arrowleft: [-step, 0], arrowright: [step, 0] }[key];
      if (way && free && !target.closest(".ed-side, .pf-block")) {
        event.preventDefault();
        patchBlock(selected, (block) => block.pos ? { ...block, pos: { ...block.pos, x: Math.min(CANVAS, Math.max(-600, block.pos.x + way[0])), y: Math.max(0, block.pos.y + way[1]) } } : block, `nudge-${selected}`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [copy, free, patchBlock, preview, redo, remove, selected, undo]);

  // ── Hướng dẫn 5 bước ──────────────────────────────────────────────
  const pickProfession = (id: string) => {
    const item = PROFESSIONS.find((one) => one.id === id)!;
    change((now) => ({ ...now, mode: "guided", theme: { ...item.theme, profession: id, lang: locale }, blocks: translateAll(starterBlocks(item), t) }));
    setPicking(false);
    if (tour) goTour("info");
    else setGuide({ on: true });
  };
  const applyTemplate = useCallback((item: PageTemplate, isNew: boolean) => {
    change(() => docFrom(localTemplate(item, locale, t)));
    setSelected("");
    if (isNew) setGuide({ on: true });
    else toast(t("Đã dùng mẫu {}", templateWords(item, locale, t).name), { action: { label: t("Hoàn tác"), onClick: undo } });
    onTemplateDone();
  }, [change, locale, onTemplateDone, setGuide, t, undo]);
  // Trang còn trống thì dùng mẫu luôn, trang đã có khối thì phải hỏi trước
  const blank = !doc.blocks.length;
  useEffect(() => {
    if (template && blank) applyTemplate(template, !page.publishedAt);
  }, [template, blank, applyTemplate, page.publishedAt]);

  const steps: GuideStep[] = [
    { id: "job", name: t("Chọn nghề"), hint: t("Chọn nghề để có trang mẫu hợp với bạn."), done: !!doc.theme.profession, action: { label: t("Chọn nghề"), run: () => setPicking(true) } },
    { id: "info", name: t("Điền thông tin chính"), hint: t("Gõ tới đâu, trang mẫu đổi tới đó."), done: !!profile.owner.title && !!profile.owner.bio },
    { id: "block", name: t("Đổi hoặc thêm một khối"), hint: t("Bấm vào một khối trên trang để đổi kiểu, hoặc thêm khối được gợi ý cho nghề của bạn."), done: !!guide.changed, action: { label: t("Xem khối gợi ý"), run: () => setPanel("add") } },
    { id: "phone", name: t("Xem trên điện thoại"), hint: t("Nhà tuyển dụng hay mở link bằng điện thoại."), done: !!guide.phone || device === "phone", action: { label: t("Xem khổ điện thoại"), run: () => setDevice("phone") } },
    { id: "send", name: t("Xuất bản và chép link"), hint: t("Xuất bản xong, chép link rồi gửi đi."), done: !!page.publishedAt && !!guide.copied, action: { label: t("Xuất bản"), run: () => setPublishing(true) } },
  ];

  // ── Chỉ từng bước trên nút thật, chỉ chạy khi bấm Hướng dẫn ───────
  const visible = doc.blocks.filter((block) => !block.hidden);
  const editable = visible.find((block) => block.type === "hero") ?? visible[0];
  const listed = visible.find((block) => blockType(block.type)!.source || fieldsOf(blockType(block.type)!).some((field) => field.kind === "list"));
  const showBlock = (block?: Block) => { setPanel(null); setSelected(block?.id ?? ""); };
  const showPanel = (id: Panel | null) => { setSelected(""); setPanel(id); };
  const saveOwner = () => { setOwnerDraft({}); onDataChange(); };
  const tourSteps: (TourStep & { skip?: boolean; enter?: () => void })[] = [
    { id: "job", target: ".ed-start li button", name: t("Chọn nghề của bạn"), text: t("Bấm vào nghề gần với bạn nhất để có ngay một trang mẫu. Sau này vẫn đổi lại được."), skip: !tourFromStart },
    { id: "info", target: ".ed-main-area", name: t("Giới thiệu bản thân"), text: t("Điền tên, nghề và vài câu về bạn. Trang mẫu đổi theo khi bạn gõ."), enter: () => showPanel(null), body: <OwnerForm owner={profile.owner} onType={(draft) => setOwnerDraft((old) => ({ ...old, ...draft }))} onDone={() => { saveOwner(); goTour("add"); }} /> },
    { id: "add", target: ".ed-panel", name: t("Thêm khối"), text: t("Trang được ghép từ nhiều khối, mỗi khối là một phần như giới thiệu, dự án, liên hệ. Chọn một loại khối, rồi bấm vào kiểu bạn thích để thêm vào trang."), enter: () => showPanel("add") },
    { id: "edit", target: ".ed-side-end", name: t("Sửa một khối"), text: t("Bấm vào khối nào trên trang thì bảng này hiện ra. Đổi chữ, ảnh và kiểu của khối đó ở đây."), skip: !editable, enter: () => showBlock(editable) },
    { id: "list", target: ".ed-side-end .ed-list", name: t("Sửa danh sách trong khối"), text: t("Khối này có nhiều mục. Bấm tên mục để mở ra sửa, mũi tên để đổi thứ tự, thùng rác để xoá, Thêm mục để có mục mới."), skip: !listed, enter: () => showBlock(listed) },
    { id: "move", target: ".ed-tools", name: t("Sắp xếp các khối"), text: t("Thanh này nằm trên khối đang chọn, dùng để đổi chỗ, nhân đôi, ẩn hoặc xoá khối. Lỡ tay thì bấm Hoàn tác ở thanh trên."), skip: !editable, enter: () => showBlock(editable) },
    { id: "draw", target: ".ed-panel", name: t("Tự vẽ khối riêng"), text: t("Không có khối vừa ý thì bấm Vẽ mới, Ghép cảnh, hoặc tải hình của bạn lên."), enter: () => showPanel("mine") },
    { id: "theme", target: ".ed-panel", name: t("Đổi màu và chữ"), text: t("Chọn màu, phông chữ và ngôn ngữ ở đây. Cả trang đổi theo cùng lúc."), enter: () => showPanel("theme") },
    { id: "phone", target: "[data-tour=device]", name: t("Xem trên điện thoại"), text: t("Bấm hình điện thoại để xem trang trên màn hình nhỏ, vì nhà tuyển dụng hay mở link bằng điện thoại. Bấm hình máy tính để quay lại."), enter: () => showPanel(null) },
    { id: "preview", target: "[data-tour=preview]", name: t("Xem thử cả trang"), text: t("Bấm vào đây để xem trang đúng như người khác sẽ thấy."), enter: () => showPanel(null) },
    { id: "publish", target: "[data-tour=publish]", name: t("Xuất bản và gửi link"), text: t("Ưng ý rồi thì bấm Xuất bản, chép link và gửi đi. Sau này sửa gì, bấm Xuất bản lần nữa thì người xem mới thấy."), enter: () => showPanel(null) },
  ];
  function goTour(id: string) {
    setOwnerDraft({});
    setTour(id);
    tourSteps.find((step) => step.id === id)?.enter?.();
  }
  const closeTour = () => {
    setOwnerDraft({});
    setTour("");
    document.querySelector<HTMLElement>(".ed-help")?.focus({ preventScroll: true });
  };
  const startTour = () => {
    if (tour) return closeTour();
    const fromStart = picking || !doc.blocks.length;
    setGuide({ on: false });
    setTourFromStart(fromStart);
    setPicking(fromStart);
    if (fromStart) setTour("job");
    else goTour("info");
  };
  // Lúc còn chọn nghề, trang chưa có khối nào nên cứ đếm đủ các bước. Khối vừa bị xoá thì vẫn giữ bước đang xem
  const shownSteps = tourSteps.filter((step) => picking || !step.skip || step.id === tour);
  const tourAt = shownSteps.findIndex((step) => step.id === tour);
  const tourStep = shownSteps[tourAt];
  const tourBack = shownSteps[tourAt - 1];
  const tourNext = shownSteps[tourAt + 1];
  const tourCard = tourStep && (
    <Tour key={tour} step={tourStep} index={tourAt} total={shownSteps.length} onClose={closeTour}
      next={tour === "job" ? undefined : !tourNext ? t("Xong") : tour === "info" ? t("Bỏ qua bước này") : t("Tiếp theo")}
      onBack={tourBack && tourBack.id !== "job" ? () => goTour(tourBack.id) : undefined}
      onNext={() => tourNext ? goTour(tourNext.id) : closeTour()} />
  );

  const status = { saved: [t("Đã lưu"), Check], dirty: [t("Đang lưu"), Loader2], saving: [t("Đang lưu"), Loader2], error: [t("Chưa lưu được"), CloudOff], conflict: [t("Có bản mới hơn"), CloudOff] }[editor.state] as [string, typeof Check];
  const [statusText, StatusIcon] = status;

  if (picking) return <ProfessionPicker major={profile.owner.major} onPick={pickProfession} onSkip={() => { setPicking(false); setGuide({ skipped: true }); if (tour) goTour("info"); }} onHelp={startTour}>{tourCard}</ProfessionPicker>;

  if (preview) return (
    <div className="ed-preview">
      <button type="button" className="ed-btn ed-main ed-preview-off" onClick={() => setPreview(false)}><X size={16} />{t("Quay lại sửa")}</button>
      <PageView doc={{ ...doc, components }} data={data} />
    </div>
  );

  return (
    <div className="ed">
      <header className="ed-top">
        <Link href="/" className="ed-home">DenDen</Link>
        <p className={`ed-status is-${editor.state}`} role="status"><StatusIcon size={15} className={editor.state === "dirty" || editor.state === "saving" ? "ed-spin" : ""} /><span>{statusText}</span></p>
        <div className="ed-segment" role="group" aria-label={t("Chế độ sắp xếp")}>
          <button type="button" aria-pressed={!free} onClick={() => switchMode("guided")} title={t("Khối tự xếp thẳng hàng")}>{t("Có hướng dẫn")}</button>
          <button type="button" aria-pressed={free} onClick={() => switchMode("free")} title={t("Đặt khối ở bất kỳ đâu")}>{t("Tự do")}</button>
        </div>
        <div className="ed-segment" data-tour="device" role="group" aria-label={t("Khổ xem")}>
          <button type="button" aria-label={t("Khổ máy tính")} aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}><Monitor size={17} /></button>
          <button type="button" aria-label={t("Khổ điện thoại")} aria-pressed={device === "phone"} onClick={() => setDevice("phone")}><Smartphone size={17} /></button>
        </div>
        <div className="ed-top-end">
          <button type="button" className="ed-icon" aria-label={t("Hoàn tác")} title={t("Hoàn tác")} disabled={!editor.canUndo} onClick={undo}><Undo2 size={18} /></button>
          <button type="button" className="ed-icon" aria-label={t("Làm lại")} title={t("Làm lại")} disabled={!editor.canRedo} onClick={redo}><Redo2 size={18} /></button>
          <span className="ed-prefs"><LanguagePicker className="ed-icon" /><ThemeToggle className="ed-icon" /></span>
          <button type="button" className="ed-btn ed-help" aria-pressed={!!tour} onClick={startTour}><LifeBuoy size={16} /><span>{t("Hướng dẫn")}</span></button>
          <button type="button" className="ed-btn" data-tour="preview" onClick={() => setPreview(true)}><Eye size={16} /><span>{t("Xem thử")}</span></button>
          <button type="button" className="ed-btn ed-main" data-tour="publish" onClick={() => setPublishing(true)}>{t("Xuất bản")}</button>
        </div>
      </header>
      {(editor.state === "conflict" || editor.state === "error") && (
        <div className="ed-alert" role="alert"><p>{editor.problem}</p>{editor.state === "conflict" ? <button type="button" className="ed-btn" onClick={() => window.location.reload()}>{t("Tải bản mới")}</button> : <button type="button" className="ed-btn" onClick={editor.save}>{t("Lưu lại")}</button>}</div>
      )}
      <div className="ed-body">
        <nav className="ed-rail ed-side" aria-label={t("Công cụ")}>
          {PANELS.map(([id, label, Icon]) => <button key={id} type="button" aria-pressed={panel === id} onClick={() => openPanel(id)}><Icon size={20} /><span>{t(label)}</span></button>)}
        </nav>
        {panel && (
          <div className="ed-panel ed-side">
            <header><h2>{t(PANELS.find(([id]) => id === panel)![1])}</h2><button type="button" className="ed-icon" aria-label={t("Đóng bảng")} onClick={() => setPanel(null)}><X size={18} /></button></header>
            {panel === "add" && <CatalogPanel theme={pageTheme} used={doc.blocks.map((block) => `${block.type}/${block.variant}`).join(" ")} onAdd={add} onAddSection={addSection} onGrab={grabNew} onProfession={(id) => setTheme({ profession: id })} />}
            {panel === "layers" && <LayersPanel blocks={doc.blocks} selected={selected} onSelect={(id) => { setSelected(id); frame.current?.querySelector(`[data-block="${id}"]`)?.scrollIntoView({ block: "center" }); }} onOrder={order} onHide={hide} onRemove={remove} />}
            {panel === "theme" && <ThemePanel theme={pageTheme} onChange={setTheme} onLang={setLang} />}
            {panel === "mine" && <MinePanel components={mine} theme={doc.theme} used={new Set(doc.blocks.map((block) => String(block.props.componentId ?? "")))} onAdd={(id) => insert(newBlock("custom", mine.find((item) => item.id === id)?.design?.scene ? "full" : "medium", { componentId: id }))} />}
          </div>
        )}
        <main className="ed-main-area">
          {free && device === "phone" && <p className="ed-banner">{t("Trên điện thoại, trang tự do xếp thành một cột từ trên xuống. Chuyển về khổ máy tính để kéo khối.")}</p>}
          <Canvas doc={doc} data={data} components={components} device={device} selected={selected} dropAt={drag && !free ? drag.at : null} frameRef={frame} actions={actions} />
        </main>
        {current && (
          <div className="ed-side ed-side-end">
            <Inspector block={current} theme={pageTheme} data={data} components={mine} onClose={() => setSelected("")} onData={onDataChange}
              onVariant={(variant) => { patchBlock(current.id, (block) => ({ ...block, variant })); setGuide({ changed: true }); }}
              onProp={(key, value) => patchBlock(current.id, (block) => ({ ...block, props: { ...block.props, [key]: value } }), `${current.id}-${key}`)} />
          </div>
        )}
        {guide.on && !current && !tour && <GuideDock steps={steps} owner={profile.owner} onType={(draft) => setOwnerDraft((old) => ({ ...old, ...draft }))} onOwnerSaved={saveOwner} onClose={() => setGuide({ on: false })} />}
      </div>
      {tourCard}
      {drag && <div className="ed-ghost" style={{ transform: `translate(${drag.x + 12}px, ${drag.y + 8}px)` }}>{drag.label}</div>}
      {template && !blank && (
        <Dialog title={t("Dùng mẫu {}?", templateWords(template, locale, t).name)} onClose={onTemplateDone}>
          <p>{t("Mẫu này sẽ thay {} khối đang có trong bản nháp. Hồ sơ của bạn giữ nguyên, trang đã xuất bản chưa đổi, và bạn bấm Hoàn tác được.", doc.blocks.length)}</p>
          <div className="ed-dialog-end"><button type="button" className="ed-btn" onClick={onTemplateDone}>{t("Giữ trang hiện tại")}</button><button type="button" className="ed-btn ed-main" onClick={() => applyTemplate(template, false)}>{t("Dùng mẫu này")}</button></div>
        </Dialog>
      )}
      {publishing && <PublishDialog page={page} empty={namesOf(emptyBlocks(doc, data))} sample={namesOf(sampleBlocks(doc, inPage))} onPublish={editor.publish} onClose={() => setPublishing(false)} onCopied={() => setGuide({ copied: true })} />}
    </div>
  );
}
