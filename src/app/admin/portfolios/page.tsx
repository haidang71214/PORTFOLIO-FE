"use client";

import { useState } from "react";
import { ExternalLink, Palette } from "@/components/site/icons";
import { toast } from "sonner";
import { templateDoc } from "@/utils/blockTemplate";
import { Modal } from "@/components/site/Modal";
import { useGetAllUsersQuery } from "@/store/queries/auth";
import { useAdminChangeThemeMutation, useGetAllPortfoliosQuery } from "@/store/queries/profile";
import { useGetAllTemplatesQuery } from "@/store/queries/templates";
import type { AuthUser, ProfileData, ThemeTemplate } from "@/types";
import { Choice, Face, ListState, matches, SearchBox, Submit, useShown } from "../_components/parts";
import { errorMessage } from "@/utils/errorMessage";

type Row = ProfileData & { owner?: AuthUser; theme?: ThemeTemplate };

function ThemeForm({ row, themes, onClose }: { row: Row; themes: ThemeTemplate[]; onClose: () => void }) {
  const [theme, setTheme] = useState(row.theme_id ?? "");
  const [problem, setProblem] = useState("");
  const [change, { isLoading }] = useAdminChangeThemeMutation();
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!theme) return setProblem("Chọn một giao diện");
    try {
      await change({ userId: row.user_id, theme_id: theme }).unwrap();
      toast.success("Đã đổi giao diện");
      onClose();
    } catch (error) {
      setProblem(errorMessage(error, "Chưa đổi được giao diện"));
    }
  };
  return (
    <Modal title={`Giao diện của ${row.owner?.username ?? "người dùng"}`} onClose={onClose}>
      <form className="st-form" onSubmit={save}>
        <p className="st-muted">Chỉ đổi trang portfolio kiểu cũ. Trang ghép từ các khối do chủ trang tự quyết định.</p>
        <div className="st-field"><span>Giao diện</span><Choice label="Giao diện" value={theme} onChange={setTheme} all="Chưa chọn" options={themes.map((one) => [one.id, one.name])} /></div>
        {problem && <p className="st-error" role="alert">{problem}</p>}
        <Submit busy={isLoading}>Đổi giao diện</Submit>
      </form>
    </Modal>
  );
}

export default function AdminPortfoliosPage() {
  const portfolios = useGetAllPortfoliosQuery();
  const users = useGetAllUsersQuery();
  const templates = useGetAllTemplatesQuery();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Row>();
  const all = [portfolios, users, templates];
  const rows: Row[] = (portfolios.data as ProfileData[] ?? []).map((item) => ({ ...item, owner: users.data?.find((one) => one.id === item.user_id), theme: templates.data?.find((one) => one.id === item.theme_id) }));
  const found = rows.filter((row) => matches(query, row.owner?.username, row.owner?.email, row.title, row.bio));
  const { shown, more } = useShown(found);
  return <>
    <header><h1>Hồ sơ</h1><p className="st-lead">{portfolios.data ? `${rows.length} người đã điền hồ sơ.` : ""}</p></header>
    <SearchBox label="Tìm theo tên, email hoặc nội dung" value={query} onChange={setQuery} />
    <ListState loading={all.some((one) => one.isLoading)} error={all.find((one) => one.error)?.error} empty={!found.length && "Không có hồ sơ nào khớp"} retry={() => all.forEach((one) => one.refetch())}>
      <ul className="st-list">{shown.map((row) => (
        <li key={row.id} className="st-item ad-row">
          <Face user={row.owner} />
          <div><h3>{row.owner?.username ?? "Tài khoản đã xoá"}</h3><p className="st-muted">{row.title || "Chưa có chức danh"}</p><p className="st-muted">Giao diện: {row.theme?.name ?? "chưa chọn"}</p></div>
          <div className="st-row">
            <button type="button" className="st-btn st-small" onClick={() => setEditing(row)}><Palette size={15} />Đổi giao diện</button>
            <a className="st-btn st-small" href={`/portfolio/${row.user_id}`} target="_blank" rel="noreferrer"><ExternalLink size={15} />Xem trang</a>
          </div>
        </li>
      ))}</ul>
      {more}
    </ListState>
    {editing && <ThemeForm row={editing} themes={(templates.data ?? []).filter((one) => one.is_active && !templateDoc(one))} onClose={() => setEditing(undefined)} />}
  </>;
}
