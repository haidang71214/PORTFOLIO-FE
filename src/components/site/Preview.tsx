"use client";

import Link from "next/link";
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { WhenNear } from "@/builder/editor/Thumb";
import { PageView } from "@/builder/PageView";
import { isBuiltIn, localTemplate, type PageTemplate } from "@/builder/templates";
import { t, useLocale, useT } from "@/i18n";

/** Vẽ nội dung ở khổ thật rồi thu nhỏ cho vừa khung */
export function Scaled({ width, children, className = "" }: { width: number; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setZoom(element.clientWidth / width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);
  return <div ref={ref} className={className}>{zoom > 0 && <div style={{ width, zoom }}>{children}</div>}</div>;
}

export const priceOf = (price: number) => price > 0 ? t("Sắp có") : t("Miễn phí");

/** Mẫu có sẵn hiện bằng ngôn ngữ của web */
export function useLocalTemplate(item: PageTemplate): PageTemplate {
  const lang = useLocale();
  const translate = useT();
  return useMemo(() => localTemplate(item, lang, translate), [item, lang, translate]);
}

/** Vẽ thật vài khối đầu của trang mẫu */
function LivePicture({ demo, data }: Pick<PageTemplate, "demo" | "data">) {
  const doc = useMemo(() => ({ ...demo, blocks: demo.blocks.slice(0, 4) }), [demo]);
  return <WhenNear className="st-tpl-pic"><span inert aria-hidden="true"><Scaled width={1100}><PageView doc={doc} data={data} mode="thumb" /></Scaled></span></WhenNear>;
}

export function TemplateCard({ item }: { item: PageTemplate }) {
  const { name, hint, demo, data } = useLocalTemplate(item);
  const lang = useLocale();
  // Mẫu có sẵn dùng ảnh chụp trước (scripts/template-posters.mjs). Mẫu của quản trị viên, hoặc ảnh chưa chụp, thì vẽ thật
  const [noPoster, setNoPoster] = useState(!isBuiltIn(item.id));
  return (
    <article className="st-tpl">
      {noPoster ? <LivePicture demo={demo} data={data} />
        // eslint-disable-next-line @next/next/no-img-element
        : <img className="st-tpl-pic" src={`/art/mau/${lang}/${item.id}.webp`} alt="" width={640} height={704} loading="lazy" decoding="async"
          // Ảnh hỏng trước khi trang kịp chạy mã thì onError không báo nữa
          ref={(image) => { if (image?.complete && !image.naturalWidth && image.currentSrc) setNoPoster(true); }} onError={() => setNoPoster(true)} />}
      <h3><Link href={`/templates/${item.id}`}>{name}</Link></h3>
      <span className="st-muted">{hint}</span>
      {item.price > 0 && <em>{priceOf(item.price)}</em>}
    </article>
  );
}
