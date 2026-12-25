"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Tabs } from "@/components/site/Tabs";
import { useGetMeQuery } from "@/store/queries/auth";
import { useAppSelector } from "@/utils/redux";
import webStorageClient from "@/utils/webStorageClient";
import { useT } from "@/i18n";

const TABS: [string, string][] = [
  ["/admin", "Tổng quan"],
  ["/admin/users", "Người dùng"],
  ["/admin/portfolios", "Hồ sơ"],
  ["/admin/templates", "Mẫu"],
  ["/admin/tech", "Công nghệ"],
  ["/admin/festivals", "Dịp lễ"],
  ["/admin/address", "Địa chỉ web"],
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticatedAccount, user } = useAppSelector((state) => state.auth);
  const allowed = isAuthenticatedAccount && user?.role === "admin";

  const me = useGetMeQuery();
  // Vừa tải lại trang thì chưa biết là ai, phải đợi server trả lời rồi mới được đưa ra ngoài
  const settled = me.isSuccess || me.isError;

  useEffect(() => {
    if (allowed) return;
    if (user) router.replace("/");
    else if (settled || !webStorageClient.getToken()) router.replace("/auth/login");
  }, [allowed, user, settled, router]);

  return (
    <div className="st">
      <div className="st-wrap st-page">
        {!allowed ? <p role="status">{t("Đang kiểm tra quyền quản trị")}</p> : (
          <div className="st-split">
            <Tabs label={t("Quản trị")} items={TABS} current={pathname} />
            <div className="st-section">{children}</div>
          </div>
        )}
      </div>
    </div>
  );
}
