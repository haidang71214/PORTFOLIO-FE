"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useT } from "@/i18n";

/** Các mục của một khu. Trên điện thoại hàng thẻ cuộn ngang, nên đưa thẻ đang mở vào giữa */
export function Tabs({ label, items, current }: { label: string; items: (readonly [href: string, name: string])[]; current: string }) {
  const t = useT();
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const tab = bar.current?.querySelector<HTMLElement>("[aria-current]");
    if (bar.current && tab) bar.current.scrollLeft = tab.offsetLeft - (bar.current.clientWidth - tab.clientWidth) / 2;
  }, [current]);
  return <nav ref={bar} className="st-tabs" aria-label={label}>{items.map(([href, name]) => <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>{t(name)}</Link>)}</nav>;
}
