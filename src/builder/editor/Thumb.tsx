"use client";

import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BlockContent, PageFrame } from "../PageView";
import { newBlock } from "../professions";
import { SAMPLE_DATA } from "../sample";
import type { BlockProps, CustomComponent, PageTheme, PortfolioData } from "../types";

const NO_COMPONENTS: Record<string, CustomComponent> = {};

/** Chỉ vẽ nội dung khi sắp cuộn tới, vì danh mục có hơn trăm mẫu */
export function WhenNear({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        // Khổ vẽ là 1040, --fit thu nó cho vừa thẻ ở mọi màn hình
        element.style.setProperty("--fit", String(entry.boundingClientRect.width / 1040));
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: "300px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <span ref={ref} className={className}>{near && children}</span>;
}

/** Ảnh xem thử của một mẫu, vẽ bằng chính khối thật với dữ liệu ví dụ */
export const Thumb = memo(function Thumb({ type, variant, theme, props, data = SAMPLE_DATA, components = NO_COMPONENTS }: {
  type: string;
  variant: string;
  theme: PageTheme;
  props?: BlockProps;
  data?: PortfolioData;
  components?: Record<string, CustomComponent>;
}) {
  const block = useMemo(() => newBlock(type, variant, props), [type, variant, props]);
  return (
    <WhenNear className="ed-thumb">
      <span className="ed-thumb-in" inert aria-hidden="true">
        <PageFrame theme={theme} data={data} components={components} mode="thumb">
          <div className={`pf-block pf-t-${type}`}><BlockContent block={block} mode="thumb" /></div>
        </PageFrame>
      </span>
    </WhenNear>
  );
});
