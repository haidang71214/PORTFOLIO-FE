"use client";

import { Component, memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./blocks.css";
import "./more.css";
import "./story.css";
import "./styles.css";
import { blockType } from "./catalog";
import { portfolioFonts } from "./fonts";
import { CANVAS, COLUMN_BELOW, canvasHeight, heightsOf, readingOrder, settle } from "./layout";
import { FRAME_MOTIONS } from "./scenes";
import { BlockMotion } from "./BlockMotion";
import { isAnimated } from "./motions";
import { blockData, isBare, pageData } from "./own";
import { styleId } from "./styles";
import { pageLang, themeVars } from "./theme";
import { viewOf } from "./blocks";
import { ArtCtx, RenderCtx, useRender, type RenderContext } from "./blocks/base";
import type { Block, CustomComponent, PageDoc, PageTheme, PortfolioData } from "./types";
import { str } from "./utils";
import type { Locale } from "@/i18n/core";
import { PageLang } from "@/i18n/page";
import { pageTranslate } from "@/i18n/page-words";

/** Một khối lỗi thì chỉ khối đó biến mất, cả trang vẫn xem được */
class BlockGuard extends Component<{ mode: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  static contextType = PageLang;
  declare context: Locale;
  render() {
    if (!this.state.failed) return this.props.children;
    return this.props.mode === "public" ? null : <p className="pf-empty">{pageTranslate(this.context)("Khối này đang lỗi. Thử đổi mẫu khác hoặc xoá khối.")}</p>;
  }
}

export const BlockContent = memo(function BlockContent({ block, mode }: { block: Block; mode: RenderContext["mode"] }) {
  const artMotion = str(block.props, "artMotion");
  const frameMotion = str(block.props, "frameMotion");
  const art = useMemo(() => ({ art: artMotion, frame: FRAME_MOTIONS.some((item) => item.value === frameMotion) ? frameMotion : "" }), [artMotion, frameMotion]);
  const context = useRender();
  const { on, born } = isAnimated(block, context.animate);
  const still = born && !on;
  const own = useMemo(() => {
    const data = block.type === "cv" ? context.page : blockData(block, context.data);
    return data === context.data && !still ? context : { ...context, data, calm: context.calm || still };
  }, [block, context, still]);
  const type = blockType(block.type);
  const variant = type?.variants.find((item) => item.id === block.variant)?.id ?? type?.variants[0].id ?? "";
  const View = viewOf(block.type, variant);
  if (!View) return null;
  return (
    <BlockGuard mode={mode} key={`${block.type}-${variant}`}>
      <ArtCtx.Provider value={art}>
        <RenderCtx.Provider value={own}>
          {still
            ? <div className="pf-calm"><View block={block} p={block.props} v={variant} /></div>
            : <View block={block} p={block.props} v={variant} />}
        </RenderCtx.Provider>
        {on && !born && mode !== "thumb" && <BlockMotion id={block.id} type={block.type} look={variant} />}
      </ArtCtx.Provider>
    </BlockGuard>
  );
});

const SKIP_IN_MENU = new Set(["hero", "menu", "footer", "divider", "cta", "quote", "custom", "cv"]);

export const anchorOf = (blocks: Block[], index: number) => {
  const { type } = blocks[index];
  const nth = blocks.slice(0, index).filter((block) => block.type === type).length;
  return nth ? `${type}-${nth + 1}` : type;
};

export function PageFrame({ theme, data, components = {}, blocks = [], mode, still, className = "", children }: {
  theme: PageTheme;
  data: PortfolioData;
  components?: Record<string, CustomComponent>;
  blocks?: Block[];
  mode: RenderContext["mode"];
  still?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { animate } = theme;
  const context = useMemo<RenderContext>(() => {
    const hasData = (block: Block) => mode !== "public" || !isBare(block, data);
    const nav = blocks.flatMap((block, index) =>
      block.hidden || SKIP_IN_MENU.has(block.type) || !str(block.props, "title") || !hasData(block) ? [] : [{ id: anchorOf(blocks, index), label: str(block.props, "title") }]);
    return { mode, data, page: pageData(blocks, data), components, nav: nav.slice(0, 7), still, animate };
  }, [mode, data, components, blocks, still, animate]);
  const lang = pageLang(theme);
  const root = useRef<HTMLDivElement>(null);
  // Khối ngoài màn hình thì mọi chuyển động CSS trong nó dừng lại
  useEffect(() => {
    if (mode === "thumb" || still || !root.current) return;
    const observer = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => target.toggleAttribute("data-away", !isIntersecting)), { rootMargin: "100px" });
    root.current.querySelectorAll(".pf-block").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [mode, blocks, still]);
  return (
    <PageLang.Provider value={lang}><RenderCtx.Provider value={context}>
      <div ref={root} lang={lang === "zh" ? "zh-Hans" : lang} className={`pf ${portfolioFonts} ${still ? "pf-still" : `pf-mode-${mode}`} ${className}`} data-style={styleId(theme.style)} style={themeVars(theme)}>{children}</div>
    </RenderCtx.Provider></PageLang.Provider>
  );
}

/**
 * Khổ rộng thì đặt khối đúng vị trí và phóng cả trang theo màn hình, khổ hẹp thì xếp một cột.
 * Hồ sơ đổi sau khi xuất bản thì khối cao khác lúc lưu, nên chiều cao luôn đo lại trên trang thật
 */
function FreeLayout({ blocks, arrange, children }: { blocks: Block[]; arrange?: (blocks: Block[]) => Block[]; children: (block: Block, style?: CSSProperties) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [heights, setHeights] = useState<Record<string, number>>({});
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth;
      setScale(width < COLUMN_BELOW ? 0 : Math.min(width / CANVAS, 1.35));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const wide = scale > 0;
  const ids = readingOrder(blocks).map((block) => block.id).join(" ");
  useLayoutEffect(() => {
    if (!wide || !canvas.current) return;
    const elements = [...canvas.current.children] as HTMLElement[];
    const order = ids.split(" ");
    const measure = () => setHeights(heightsOf(elements, (element) => order[elements.indexOf(element)]));
    measure();
    const observer = new ResizeObserver(measure);
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [wide, ids]);
  const settled = useMemo(() => {
    const next = settle(blocks, heights);
    return arrange ? arrange(next) : next;
  }, [blocks, heights, arrange]);
  const at = new Map(settled.map((block) => [block.id, block]));
  return (
    <div ref={ref}>
      {scale === 0
        ? readingOrder(blocks).map((block) => children(block))
        : (
          <div ref={canvas} className="pf-canvas" style={{ zoom: scale, height: canvasHeight(settled) }}>
            {readingOrder(blocks).map((block) => children(block, placed(at.get(block.id)!)))}
          </div>
        )}
    </div>
  );
}

export const placed = ({ pos }: Block): CSSProperties | undefined =>
  pos && { position: "absolute", left: pos.x, top: pos.y, width: pos.w, zIndex: pos.z, container: "pf / inline-size" };

/** Trang người ngoài xem */
export function PageView({ doc, data, mode = "public", still, arrange }: {
  doc: PageDoc;
  data: PortfolioData;
  mode?: RenderContext["mode"];
  still?: boolean;
  /** Sắp lại trang tự do sau khi đã biết chiều cao thật, bản in dùng để chia trang */
  arrange?: (blocks: Block[]) => Block[];
}) {
  const blocks = useMemo(() => doc.blocks.filter((block) => !block.hidden), [doc.blocks]);
  const view = (block: Block, style?: CSSProperties) => (
    <div key={block.id} id={mode === "public" ? anchorOf(blocks, blocks.indexOf(block)) : undefined} data-id={mode === "public" ? block.id : undefined} className={`pf-block pf-t-${block.type}`} style={style}>
      <BlockContent block={block} mode={mode} />
    </div>
  );
  return (
    <PageFrame theme={doc.theme} data={data} components={doc.components} blocks={blocks} mode={mode} still={still}>
      {doc.mode === "free" && mode !== "thumb"
        ? <FreeLayout blocks={blocks} arrange={arrange}>{view}</FreeLayout>
        : blocks.map((block) => view(block))}
    </PageFrame>
  );
}
