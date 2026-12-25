"use client";

import { useState } from "react";
import { ImagePlus, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { LocalPicture, okImage } from "@/components/site/LocalPicture";
import { Modal } from "@/components/site/Modal";
import { useGetTechStacksQuery, useSaveTechStackMutation, type TechStack } from "@/store/queries/projects";
import { ListState, matches, SearchBox, Submit } from "../_components/parts";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

function TechForm({ item, names, onClose }: { item?: TechStack; names: string[]; onClose: () => void }) {
  const t = useT();
  const [name, setName] = useState(item?.name ?? "");
  const [image, setImage] = useState<File>();
  const [problem, setProblem] = useState("");
  const [save, { isLoading }] = useSaveTechStackMutation();
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = name.trim();
    if (!value) return setProblem(t("Công nghệ cần có tên"));
    if (names.some((one) => one !== item?.name && one.toLowerCase() === value.toLowerCase())) return setProblem(t("Tên này đã có trong danh sách"));
    try {
      await save({ id: item?.id, name: value, image }).unwrap();
      toast.success(t("Đã lưu công nghệ"));
      onClose();
    } catch (error) {
      setProblem(errorMessage(error, t("Chưa lưu được công nghệ")));
    }
  };
  return (
    <Modal title={item ? t("Sửa công nghệ") : t("Thêm công nghệ")} onClose={onClose}>
      <form className="st-form" onSubmit={submit} noValidate>
        <label className="st-field"><span>{t("Tên")}</span><input className="st-input" name="name" maxLength={50} value={name} onChange={(event) => setName(event.target.value)} placeholder={t("Ví dụ: Blender")} /></label>
        <div className="st-field"><span>{t("Biểu tượng, không bắt buộc")}</span>
          <div className="st-pics">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {image ? <div><LocalPicture file={image} /></div> : item?.icon_url && <div><img src={item.icon_url} alt={t("Biểu tượng hiện tại")} /></div>}
            <label className="st-drop"><ImagePlus size={20} aria-hidden="true" />{t("Chọn ảnh")}<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file && okImage(file)) setImage(file); event.target.value = ""; }} /></label>
          </div>
        </div>
        {problem && <p className="st-error" role="alert">{problem}</p>}
        <Submit busy={isLoading}>{t("Lưu công nghệ")}</Submit>
      </form>
    </Modal>
  );
}

export default function AdminTechPage() {
  const t = useT();
  const { data = [], isLoading, error, refetch } = useGetTechStacksQuery();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<"new" | TechStack>();
  const found = data.filter((one) => matches(query, one.name));
  return <>
    <header className="st-between"><div><h1>{t("Công nghệ")}</h1><p className="st-lead">{t("Danh sách này hiện ra khi người dùng gắn công nghệ cho dự án.")}</p></div><button type="button" className="st-btn st-main" onClick={() => setOpen("new")}><Plus size={18} />{t("Thêm công nghệ")}</button></header>
    {data.length > 8 && <SearchBox label={t("Tìm công nghệ")} value={query} onChange={setQuery} />}
    <ListState loading={isLoading} error={error} empty={!found.length && (query ? t("Không có công nghệ nào khớp") : t("Chưa có công nghệ nào, người dùng sẽ không gắn được vào dự án"))} retry={refetch}>
      <ul className="ad-tech">{found.map((one) => (
        <li key={one.id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {one.icon_url && <img src={one.icon_url} alt="" />}<span>{one.name}</span>
          <button type="button" className="st-btn st-icon" aria-label={t("Sửa {}", one.name)} onClick={() => setOpen(one)}><Pencil size={16} /></button>
        </li>
      ))}</ul>
    </ListState>
    {open && <TechForm item={open === "new" ? undefined : open} names={data.map((one) => one.name)} onClose={() => setOpen(undefined)} />}
  </>;
}
