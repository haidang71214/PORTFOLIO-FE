"use client";

import { useMemo } from "react";
import { FileText, Download } from "lucide-react";
import { toast } from "sonner";
import { makeQr, qrPng, qrSvg } from "@/utils/qr";
import { useT } from "@/i18n";

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Mang portfolio ra giấy: mã QR và bản PDF */
export function Takeaway({ slug, link, local }: { slug: string; link: string; local: boolean }) {
  const t = useT();
  const qr = useMemo(() => makeQr(link), [link]);
  const png = async () => {
    const blob = await qrPng(qr);
    if (blob) save(blob, `${slug}-qr.png`);
    else toast.error(t("Chưa tạo được ảnh, bạn thử tải bản SVG nhé"));
  };
  return (
    <section className="ed-take" aria-label={t("Mã QR và PDF")}>
      <svg viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" role="img" aria-label={t("Mã QR mở {}", link)}><path fill="#fff" d={`M0 0h${qr.size}v${qr.size}H0z`} /><path fill="#1d1a3d" d={qr.path} /></svg>
      <div>
        <p>{t("In mã này lên CV hoặc danh thiếp, người nhận quét là mở portfolio.")}</p>
        <div className="ed-row">
          <button type="button" className="ed-btn" onClick={png}><Download size={16} />PNG</button>
          <button type="button" className="ed-btn" onClick={() => save(new Blob([qrSvg(qr)], { type: "image/svg+xml" }), `${slug}-qr.svg`)}><Download size={16} />SVG</button>
          <a className="ed-btn" href={`/p/${slug}/pdf`} target="_blank" rel="noopener"><FileText size={16} />{t("Lưu bản PDF")}</a>
        </div>
      </div>
      {local && <p className="ed-warn">{t("Mã này đang trỏ về máy của bạn nên điện thoại khác quét sẽ không mở được. Khi web đã lên mạng, quản trị viên điền địa chỉ ở mục Địa chỉ web rồi hãy in.")}</p>}
    </section>
  );
}
