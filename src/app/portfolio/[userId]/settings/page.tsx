"use client";

import React from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useGetProfileQuery } from "@/store/queries/profile";
import ThemeIT1SettingsPage from "@/app/ThemesPortfolioCommon/IT/ThemeIT1/settings/page";
import { Loader2 } from "lucide-react";
import { useT } from "@/i18n";

export default function PortfolioDynamicSettingsPage() {
  const t = useT();
  const params = useParams();
  const searchParams = useSearchParams();
  const userId = (params?.userId as string) || "";
  const queryThemeId = searchParams.get("themeId");

  const { data: profileData, isLoading } = useGetProfileQuery(userId, { skip: !userId });

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#00dbe7] w-10 h-10" />
      </div>
    );
  }

  const pf = profileData as any;
  const portfolio = pf?.data ?? pf;
  const activeThemeId = queryThemeId || portfolio?.theme_id || null;

  const DEV_TERMINAL_ID = "1c3e390c-51db-44a6-932d-20c2d3ef12a3";

  if (activeThemeId === DEV_TERMINAL_ID) {
    return <ThemeIT1SettingsPage />;
  }

  return (
    <div className="text-center py-10 font-medium">{t("Giao diện chưa được thiết lập hoặc theme này không hỗ trợ trang Settings.")}</div>
  );
}
