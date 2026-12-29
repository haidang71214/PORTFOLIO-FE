"use client";

import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BlockContent, PageFrame } from "../PageView";
import { newBlock } from "../professions";
import { SAMPLE_DATA } from "../sample";
import type { Section } from "../sections";
import { localTemplate } from "../templates";
import type { BlockProps, CustomComponent, PageTheme, PortfolioData } from "../types";
import { translateAll, useLocale, useTranslator } from "@/i18n";
import { pageLang } from "../theme";

const NO_COMPONENTS: Record<string, CustomComponent> = {};

/** Chỉ vẽ nội dung khi ở gần màn hình, cuộn xa thì bỏ đi để trả bộ nhớ, vì danh mục có mấy trăm mẫu */
export function WhenNear({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      // Khổ vẽ là 1040, --fit thu nó cho vừa thẻ ở mọi màn hình
      if (entry.isIntersecting) element.style.setProperty("--fit", String(entry.boundingClientRect.width / 1040));
      setNear(entry.isIntersecting);
    }, { root: element.closest(".ed-panel-body"), rootMargin: "600px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <span ref={ref} className={className}>{near && children}</span>;
}

/** Ảnh xem thử của một cụm khối, giữ nội dung ví dụ của mẫu nhưng mặc màu của trang */
export const SectionThumb = memo(function SectionThumb({ section, theme }: { section: Section; theme: PageTheme }) {
  const lang = pageLang(theme);
  const translate = useTranslator(lang);
  const shown = useMemo(() => localTemplate(section.template, lang, translate), [section, lang, translate]);
  return (
    <WhenNear className="ed-thumb ed-thumb-tall">
      <span className="ed-thumb-in" inert aria-hidden="true">
        <PageFrame theme={theme} data={shown.data} components={NO_COMPONENTS} mode="thumb">
          {section.at.map((index) => <div key={index} className={`pf-block pf-t-${shown.demo.blocks[index].type}`}><BlockContent block={shown.demo.blocks[index]} mode="thumb" /></div>)}
        </PageFrame>
      </span>
    </WhenNear>
  );
});

/** Ảnh xem thử của một mẫu, vẽ bằng chính khối thật với dữ liệu ví dụ */
export const Thumb = memo(function Thumb({ type, variant, theme: lookOf, props, data = SAMPLE_DATA, components = NO_COMPONENTS }: {
  type: string;
  variant: string;
  theme: PageTheme;
  props?: BlockProps;
  data?: PortfolioData;
  components?: Record<string, CustomComponent>;
}) {
  const locale = useLocale();
  // Trong trình ghép, nội dung ví dụ theo ngôn ngữ của trang. Ở nơi khác thì theo ngôn ngữ của web
  const lang = lookOf.lang ? pageLang(lookOf) : locale;
  const translate = useTranslator(lang);
  const theme = useMemo(() => ({ ...lookOf, lang }), [lookOf, lang]);
  const block = useMemo(() => translateAll(newBlock(type, variant, props), translate), [type, variant, props, translate]);
  const shown = useMemo(() => translateAll(data, translate), [data, translate]);
  return (
    <WhenNear className="ed-thumb">
      <span className="ed-thumb-in" inert aria-hidden="true">
        <PageFrame theme={theme} data={shown} components={components} mode="thumb">
          <div className={`pf-block pf-t-${type}`}><BlockContent block={block} mode="thumb" /></div>
        </PageFrame>
      </span>
    </WhenNear>
  );
});
