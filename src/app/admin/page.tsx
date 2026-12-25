"use client";

import Link from "next/link";
import { MAJORS } from "@/constants/majors";
import { useGetAllUsersQuery } from "@/store/queries/auth";
import { useGetAllPortfoliosQuery } from "@/store/queries/profile";
import { useGetAllTemplatesQuery } from "@/store/queries/templates";
import { day, Face, ListState } from "./_components/parts";
import { useT } from "@/i18n";

export default function AdminOverviewPage() {
  const t = useT();
  const users = useGetAllUsersQuery();
  const portfolios = useGetAllPortfoliosQuery();
  const templates = useGetAllTemplatesQuery();
  const all = [users, portfolios, templates];
  const people = users.data ?? [];
  const newest = [...people].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)).slice(0, 5);
  const figures: [string, number, string][] = [
    [t("Người dùng"), people.length, "/admin/users"],
    [t("Quản trị viên"), people.filter((one) => one.role === "admin").length, "/admin/users?role=admin"],
    [t("Hồ sơ"), portfolios.data?.length ?? 0, "/admin/portfolios"],
    [t("Mẫu trên máy chủ"), templates.data?.length ?? 0, "/admin/templates"],
  ];
  return <>
    <header className="st-between"><h1>{t("Tổng quan")}</h1><Link className="st-btn" href="/admin/users?action=new">{t("Thêm tài khoản")}</Link></header>
    <ListState loading={all.some((one) => one.isLoading)} error={all.find((one) => one.error)?.error} empty={false} retry={() => all.forEach((one) => one.refetch())}>
      <dl className="ad-figures">{figures.map(([label, value, href]) => <div key={label}><dt><Link href={href}>{label}</Link></dt><dd>{value.toLocaleString("vi-VN")}</dd></div>)}</dl>
      <div className="ad-two">
        <section className="st-section">
          <h2>{t("Người dùng theo ngành")}</h2>
          <ul className="ad-bars">
            {MAJORS.map(([key, name]) => {
              const count = people.filter((one) => one.major === key).length;
              const share = people.length ? count / people.length : 0;
              return <li key={key}><span>{t(name)}</span><span>{t("{} người, {}%", count, Math.round(share * 100))}</span><i aria-hidden="true"><b style={{ transform: `scaleX(${share})` }} /></i></li>;
            })}
          </ul>
        </section>
        <section className="st-section">
          <h2>{t("Mới đăng ký")}</h2>
          <ul className="ad-people">{newest.map((one) => <li key={one.id}><Face user={one} /><span><strong>{one.username}</strong><span className="st-muted">{one.email}</span></span><span className="st-muted">{day(one.created_at)}</span></li>)}</ul>
          <Link className="st-link" href="/admin/users">{t("Xem tất cả người dùng")}</Link>
        </section>
      </div>
    </ListState>
  </>;
}
