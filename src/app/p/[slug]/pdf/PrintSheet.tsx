"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { PageView } from "@/builder/PageView";
import { avoidPageBreaks, CANVAS, fromTop } from "@/builder/layout";
import { themeVars } from "@/builder/theme";
import type { Block, PublicPage } from "@/builder/types";
import { useT } from "@/i18n";
import type { Locale } from "@/i18n/core";
import { pageTranslate } from "@/i18n/page-words";
import { makeQr } from "@/utils/qr";
import { isLocal } from "@/utils/siteAddress";
import "./print.css";

/** Khổ giấy trong print.css */
const PAPER = 1280;
const SHEET = 1810;
const splitPages = (blocks: Block[]) => avoidPageBreaks(fromTop(blocks), SHEET * (CANVAS / PAPER));

/** Bản đứng yên của portfolio, chia trang sẵn để trình duyệt lưu thành PDF */
export function PrintSheet({ page, address, lang }: { page: PublicPage; address: string; lang: Locale }) {
  const t = useT();
  const say = pageTranslate(lang);
  const paper = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(1);
  const doc = useMemo(() => {
    const blocks = page.doc.blocks.filter((block) => block.type !== "menu" && !block.hidden);
    return { ...page.doc, blocks };
  }, [page]);
  const link = page.domain ? `https://${page.domain}` : address && !isLocal(address) ? `${address}/p/${page.slug}` : "";
  const qr = useMemo(() => link ? makeQr(link) : null, [link]);

  useEffect(() => {
    const fit = () => setZoom(Math.min(1, (document.documentElement.clientWidth - 24) / PAPER));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  // Lưu khi ảnh và phông chưa về thì PDF sẽ thiếu
  useEffect(() => {
    let alive = true;
    const pictures = [...paper.current!.querySelectorAll("img")].map((image) => image.decode().catch(() => {}));
    void Promise.race([Promise.all([document.fonts.ready, ...pictures]), new Promise((done) => setTimeout(done, 15_000))]).then(() => { if (alive) setReady(true); });
    return () => { alive = false; };
  }, []);

  return (
    <div className="pdf" style={themeVars(doc.theme)}>
      {/* Phần trống cuối mỗi trang giấy lấy nền của html */}
      <style>{`html { --pdf-bg: ${(themeVars(doc.theme) as Record<string, string>)["--pf-bg"]}; }`}</style>
      <div className="pdf-bar st">
        <a href={`/p/${page.slug}`} className="st-btn st-small"><ArrowLeft size={16} />{t("Về portfolio")}</a>
        <p>{t("Bấm lưu, chọn máy in là \"Lưu dưới dạng PDF\". Nếu mất màu nền, mở phần cài đặt thêm và bật Đồ hoạ nền.")}</p>
        <button type="button" className="st-btn st-main" disabled={!ready} onClick={() => window.print()}><Printer size={18} />{ready ? t("Lưu thành PDF") : t("Đang tải ảnh")}</button>
      </div>
      <div className="pdf-paper" ref={paper} style={{ zoom }}>
        <PageView doc={doc} data={page.data} still arrange={splitPages} />
        {qr && <div className="pdf-end">
          <svg viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" aria-hidden="true"><path fill="#fff" d={`M0 0h${qr.size}v${qr.size}H0z`} /><path fill="#1d1a3d" d={qr.path} /></svg>
          <p>{say("Quét mã hoặc mở link để xem bản đầy đủ, có chuyển động.")}<br /><a href={link}>{link.replace(/^https?:\/\//, "")}</a></p>
        </div>}
      </div>
    </div>
  );
}
