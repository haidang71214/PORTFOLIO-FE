"use client";

import React from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useGetProfileQuery } from "@/store/queries/profile";
import ThemeJor1Layout from "@/app/ThemesPortfolioCommon/Jonarlist/ThemeJor1/layout";
import ThemeIT1Layout from "@/app/ThemesPortfolioCommon/IT/ThemeIT1/layout";
import { Loader2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useT } from "@/i18n";
import { useAppSelector } from "@/utils/redux";

export default function PortfolioDynamicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useT();
  const params = useParams();
  const searchParams = useSearchParams();
  const userId = (params?.userId as string) || "";
  const queryThemeId = searchParams.get("themeId");
  const isOwner = useAppSelector((state) => state.auth.user?.id) === userId;

  const { data: profileData, isLoading: profileLoading, isError: missing } = useGetProfileQuery(userId, { skip: !userId });

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf7ff] dark:bg-[#0b0912]">
        <Loader2 className="animate-spin text-[#630ed4] dark:text-[#c084fc] w-10 h-10" />
      </div>
    );
  }

  const pf = profileData as any;
  const portfolio = pf?.data ?? pf;
  
  // Trang không có hoặc đang tắt thì không vẽ giao diện nào, kể cả khi link kèm themeId.
  // Riêng chủ trang chưa có hồ sơ vẫn xem thử được giao diện
  const activeThemeId = missing && !isOwner ? null : queryThemeId || portfolio?.theme_id || null;

  // The Inkwell Journalist template ID
  const INKWELL_ID = "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d";
  // The Dev Terminal IT template ID
  const DEV_TERMINAL_ID = "1c3e390c-51db-44a6-932d-20c2d3ef12a3";

  let content;
  if (activeThemeId === INKWELL_ID) {
    content = <ThemeJor1Layout>{children}</ThemeJor1Layout>;
  } else if (activeThemeId === DEV_TERMINAL_ID) {
    content = <ThemeIT1Layout>{children}</ThemeIT1Layout>;
  } else {
    content = (
      <div className="min-h-screen bg-[#faf7ff] dark:bg-[#0b0912] text-[#1d1a24] dark:text-[#e8e0f0] flex flex-col justify-between">
        {queryThemeId && (
          <header className="h-16 border-b border-black/10 dark:border-white/10 flex items-center justify-between px-6 bg-white/40 backdrop-blur-md sticky top-0 z-50">
            <Link href="/" className="font-bold text-lg text-[#630ed4] dark:text-[#c084fc]">{t("PORTFOLIO Hub")}</Link>
            <Link href="/manager/portfolio" className="text-xs font-semibold bg-[#630ed4] text-white py-1.5 px-3 rounded hover:bg-[#630ed4]/80">{t("Quay lại Manager")}</Link>
          </header>
        )}

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white/50 dark:bg-white/5 border border-black/10 dark:border-white/10 p-8 rounded-2xl shadow-xl text-center backdrop-blur-md">
            <ShieldAlert size={48} className="text-amber-500 mx-auto mb-4" />
            <h2 className="text-lg font-bold mb-2">{missing ? t("Không tìm thấy portfolio này") : t("Chưa chọn giao diện")}</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              {missing ? t("Link có thể gõ thiếu chữ, hoặc chủ trang đã đổi địa chỉ.") : t("Chủ trang chưa chọn giao diện cho trang kiểu cũ.")}
              {queryThemeId && t(" Hãy truy cập Manager để chọn và áp dụng giao diện!")}
            </p>
            {queryThemeId && (
              <Link href="/manager/portfolio" className="inline-block w-full bg-[#630ed4] text-white font-semibold py-2 rounded-lg hover:bg-[#630ed4]/80 transition-colors">{t("Đi tới Thiết lập Portfolio")}</Link>
            )}
          </div>
        </main>

        <footer className="py-6 text-center border-t border-black/10 dark:border-white/10 text-xs text-zinc-400">{t("© 2026 Portfolio Platform. All rights reserved.")}</footer>
      </div>
    );
  }

  return (
    <div className="mt-[-4rem] min-h-[calc(100vh+4rem)] relative z-40 bg-[#fcf8ed] dark:bg-[#0b0912]">
      {content}
    </div>
  );
}
