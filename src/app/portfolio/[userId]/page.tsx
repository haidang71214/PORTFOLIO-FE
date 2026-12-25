"use client";

import React from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useGetProfileQuery } from "@/store/queries/profile";
import ThemeJor1ProfilePage from "@/app/ThemesPortfolioCommon/Jonarlist/ThemeJor1/page";
import ThemeIT1ProfilePage from "@/app/ThemesPortfolioCommon/IT/ThemeIT1/page";
import { Loader2 } from "lucide-react";
import { useT } from "@/i18n";

export default function PortfolioDynamicPage() {
  const t = useT();
  const params = useParams();
  const searchParams = useSearchParams();
  const userId = (params?.userId as string) || "";
  const queryThemeId = searchParams.get("themeId");

  const { data: profileData, isLoading } = useGetProfileQuery(userId, { skip: !userId });

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#630ed4] dark:text-[#c084fc] w-10 h-10" />
      </div>
    );
  }

  const pf = profileData as any;
  const portfolio = pf?.data ?? pf;
  const activeThemeId = queryThemeId || portfolio?.theme_id || null;

  const INKWELL_ID = "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d";
  const DEV_TERMINAL_ID = "1c3e390c-51db-44a6-932d-20c2d3ef12a3";

  if (activeThemeId === INKWELL_ID) {
    return <ThemeJor1ProfilePage userId={userId} />;
  } else if (activeThemeId === DEV_TERMINAL_ID) {
    return <ThemeIT1ProfilePage userId={userId} />;
  }

  return (
    <div className="text-center py-10 font-medium">{t("Giao diện chưa được thiết lập.")}</div>
  );
}
