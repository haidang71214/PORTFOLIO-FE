"use client";

import Link from "next/link";
import { useT } from "@/i18n";

export default function PortfolioNotFound() {
  const t = useT();
  return (
    <div className="mx-auto grid min-h-screen max-w-xl content-center gap-4 p-8">
      <h1 className="text-4xl font-bold tracking-tight">{t("Link này đang tắt hoặc không tồn tại")}</h1>
      <p className="text-lg">{t("Kiểm tra lại link, hoặc hỏi người đã gửi cho bạn. Có thể họ vừa đổi tên link.")}</p>
      <Link href="/" className="font-semibold underline underline-offset-4">{t("Về trang chủ")}</Link>
    </div>
  );
}
