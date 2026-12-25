"use client";

import Link from "next/link";
import { useT } from "@/i18n";

export default function NotFound() {
  const t = useT();
  return (
    <div className="st"><div className="st-wrap st-page">
      <div className="st-empty">
        <h1>{t("Trang này không có ở đây")}</h1>
        <p className="st-lead">{t("Link có thể gõ thiếu chữ, hoặc chủ trang đã đổi địa chỉ.")}</p>
        <div className="st-row"><Link href="/" className="st-btn st-main">{t("Về trang chủ")}</Link><Link href="/templates" className="st-btn">{t("Xem kho mẫu")}</Link></div>
      </div>
    </div></div>
  );
}
