"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { LocalPicture, okImage } from "@/components/site/LocalPicture";
import { Modal } from "@/components/site/Modal";
import { useAuthModal } from "@/context/AuthModalContext";
import { useGetMeQuery } from "@/store/queries/auth";
import {
  useAddProjectImageMutation, useCreateProjectMutation, useDeleteProjectMutation, useGetMyProjectsQuery, useGetProjectQuery, useGetTechStacksQuery,
  useRemoveProjectImageMutation, useSetProjectTechMutation, useUpdateProjectMutation, type Project, type ProjectDetail,
} from "@/store/queries/projects";
import { errorMessage } from "@/utils/errorMessage";
import { fullUrl } from "@/utils/links";
import { useT } from "@/i18n";

const LINKS = [["demo_url", "Link xem thử"], ["github_url_fe", "Mã nguồn giao diện"], ["github_url_be", "Mã nguồn máy chủ"]] as const;

function ProjectForm({ project, order, onClose }: { project?: ProjectDetail; order: number; onClose: () => void }) {
  const t = useT();
  const [form, setForm] = useState({ title: project?.title ?? "", description: project?.description ?? "", demo_url: project?.demo_url ?? "", github_url_fe: project?.github_url_fe ?? "", github_url_be: project?.github_url_be ?? "" });
  const [cover, setCover] = useState<File>();
  const [added, setAdded] = useState<File[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const before = useMemo(() => project?.project_tech_stack.flatMap((item) => item.tech_stack ?? []).map((item) => item.id) ?? [], [project]);
  const [tech, setTech] = useState(before);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const { data: stacks = [] } = useGetTechStacksQuery();
  const [create] = useCreateProjectMutation();
  const [update] = useUpdateProjectMutation();
  const [addImage] = useAddProjectImageMutation();
  const [removeImage] = useRemoveProjectImageMutation();
  const [setProjectTech] = useSetProjectTechMutation();
  const set = (key: keyof typeof form) => (event: { target: { value: string } }) => setForm((old) => ({ ...old, [key]: event.target.value }));
  const kept = project?.project_images.filter((image) => !removed.includes(image.id)) ?? [];

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.title.trim()) return setProblem(t("Dự án cần có tên"));
    setBusy(true);
    setProblem("");
    let id = project?.id;
    try {
      const links = Object.fromEntries(LINKS.map(([key]) => [key, fullUrl(form[key].trim())]));
      const input = { ...form, ...links, title: form.title.trim(), ...(cover && { image: cover }) };
      if (id) await update({ id, ...input }).unwrap();
      else id = (await create({ ...input, order_index: order, is_active: true }).unwrap()).id;
    } catch (error) {
      setProblem(errorMessage(error, t("Chưa lưu được dự án")));
      return setBusy(false);
    }
    // Phần chính đã lưu. Ảnh hay công nghệ nào lỗi thì báo riêng, không bắt nhập lại từ đầu
    const target = id;
    const results = [
      ...await Promise.allSettled(removed.map((image) => removeImage(image).unwrap())),
      ...await Promise.allSettled([...tech.filter((one) => !before.includes(one)).map((techId) => ({ techId, on: true })), ...before.filter((one) => !tech.includes(one)).map((techId) => ({ techId, on: false }))].map((change) => setProjectTech({ id: target, ...change }).unwrap())),
    ];
    for (const [index, image] of added.entries()) results.push(...await Promise.allSettled([addImage({ id: target, image, order: kept.length + index }).unwrap()]));
    const failed = results.filter((result) => result.status === "rejected").length;
    if (failed) toast.error(t("Đã lưu dự án, nhưng {} ảnh hoặc công nghệ chưa cập nhật được. Mở lại dự án để thử tiếp.", failed));
    else toast.success(t("Đã lưu dự án"));
    onClose();
  };

  return (
    <Modal title={project ? t("Sửa dự án") : t("Thêm dự án")} onClose={onClose}>
      <form className="st-form" onSubmit={save} noValidate>
        <label className="st-field"><span>{t("Tên dự án")}</span><input className="st-input" name="title" value={form.title} onChange={set("title")} maxLength={150} /></label>
        <label className="st-field"><span>{t("Mô tả")}</span><textarea className="st-input" name="description" rows={4} value={form.description} onChange={set("description")} placeholder={t("Dự án làm gì, bạn làm phần nào, kết quả ra sao")} /></label>
        <div className="st-field"><span>{t("Ảnh bìa")}</span>
          <div className="st-pics">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {cover ? <div><LocalPicture file={cover} /></div> : project?.thumbnail && <div><img src={project.thumbnail} alt={t("Ảnh bìa hiện tại")} /></div>}
            <label className="st-drop"><ImagePlus size={20} aria-hidden="true" />{cover || project?.thumbnail ? t("Đổi ảnh") : t("Chọn ảnh")}<input type="file" name="cover" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file && okImage(file)) setCover(file); event.target.value = ""; }} /></label>
          </div>
        </div>
        <div className="st-field"><span>{t("Ảnh khác")}</span>
          <ul className="st-pics">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {kept.map((image, index) => <li key={image.id}><img src={image.image_url} alt={t("Ảnh {}", index + 1)} /><button type="button" aria-label={t("Xoá ảnh {}", index + 1)} onClick={() => setRemoved((old) => [...old, image.id])}><X size={16} /></button></li>)}
            {added.map((file, index) => <li key={`${file.name}-${file.lastModified}-${index}`}><LocalPicture file={file} /><button type="button" aria-label={t("Bỏ ảnh {}", file.name)} onClick={() => setAdded((old) => old.filter((one) => one !== file))}><X size={16} /></button></li>)}
            <li className="st-drop"><ImagePlus size={20} aria-hidden="true" />{t("Thêm ảnh")}<input type="file" name="images" aria-label={t("Thêm ảnh khác")} multiple accept="image/*" onChange={(event) => { const files = [...event.target.files ?? []].filter(okImage); setAdded((old) => [...old, ...files]); event.target.value = ""; }} /></li>
          </ul>
        </div>
        {LINKS.map(([key, label]) => <label key={key} className="st-field"><span>{t(label)}</span><input className="st-input" name={key} inputMode="url" maxLength={255} value={form[key]} onChange={set(key)} placeholder="https://" /></label>)}
        {stacks.length > 0 && (
          <div className="st-field"><span>{t("Công nghệ")}</span>
            <div className="st-chips">{stacks.map((item) => <button key={item.id} type="button" aria-pressed={tech.includes(item.id)} onClick={() => setTech((old) => old.includes(item.id) ? old.filter((one) => one !== item.id) : [...old, item.id])}>{item.name}</button>)}</div>
          </div>
        )}
        {problem && <p className="st-error" role="alert">{problem}</p>}
        <button className="st-btn st-main" disabled={busy}>{busy && <Loader2 size={17} className="st-spin" />}{busy ? t("Đang lưu") : t("Lưu dự án")}</button>
      </form>
    </Modal>
  );
}

function EditProject({ id, onClose }: { id: string; onClose: () => void }) {
  const t = useT();
  const { currentData, error, isFetching } = useGetProjectQuery(id, { refetchOnMountOrArgChange: true });
  const [first, setFirst] = useState<ProjectDetail>();
  // Giữ bản lúc mở, để dữ liệu tải lại giữa lúc lưu không đè lên chữ đang gõ
  if (!first && currentData && !isFetching) setFirst(currentData);
  if (first) return <ProjectForm project={first} order={first.order_index ?? 0} onClose={onClose} />;
  return <Modal title={t("Sửa dự án")} onClose={onClose}><p role="status">{error ? errorMessage(error, t("Không mở được dự án này")) : t("Đang mở dự án")}</p></Modal>;
}

export default function ProjectsPage() {
  const t = useT();
  const { data: me, isLoading: checking } = useGetMeQuery();
  const { openLogin } = useAuthModal();
  const { data, isLoading, error, refetch } = useGetMyProjectsQuery(me?.id ?? "", { skip: !me });
  const [open, setOpen] = useState<"new" | { id: string } | null>(null);
  const [removing, setRemoving] = useState<Project>();
  const [update, { isLoading: updating }] = useUpdateProjectMutation();
  const [remove, { isLoading: deleting }] = useDeleteProjectMutation();
  const projects = useMemo(() => [...data ?? []].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)), [data]);

  const attempt = async (work: Promise<unknown>, fallback: string) => {
    try {
      await work;
      return true;
    } catch (problem) {
      toast.error(errorMessage(problem, fallback));
      return false;
    }
  };
  const move = (from: number, step: -1 | 1) => {
    const next = [...projects];
    [next[from], next[from + step]] = [next[from + step], next[from]];
    const changed = next.flatMap((item, index) => item.order_index === index ? [] : [update({ id: item.id, order_index: index }).unwrap()]);
    return attempt(Promise.all(changed), t("Chưa đổi được thứ tự"));
  };

  if (!me) return (
    <div className="st"><div className="st-wrap st-page">{checking
      ? <p role="status">{t("Đang mở dự án của bạn")}</p>
      : <div className="st-empty"><h1>{t("Đăng nhập để quản lý dự án")}</h1><button type="button" className="st-btn st-main" onClick={openLogin}>{t("Đăng nhập")}</button></div>}</div></div>
  );
  return (
    <div className="st">
      <div className="st-wrap st-page">
        <header className="st-between">
          <div><h1>{t("Dự án của tôi")}</h1><p className="st-lead">{t("Nhập một lần, mọi khối dự án trong portfolio đều dùng chung.")}</p></div>
          {projects.length > 0 && <button type="button" className="st-btn st-main" onClick={() => setOpen("new")}><Plus size={18} />{t("Thêm dự án")}</button>}
        </header>
        {isLoading && <p role="status">{t("Đang tải dự án")}</p>}
        {error && <div className="st-empty"><p>{errorMessage(error, t("Không tải được dự án"))}</p><button type="button" className="st-btn" onClick={refetch}>{t("Thử lại")}</button></div>}
        {data && !projects.length && (
          <div className="st-empty is-work"><h2>{t("Chưa có dự án nào")}</h2><p className="st-lead">{t("Bắt đầu với dự án bạn tự hào nhất. Có ảnh và một câu nói rõ bạn làm phần nào là đủ.")}</p><button type="button" className="st-btn st-main" onClick={() => setOpen("new")}><Plus size={18} />{t("Thêm dự án")}</button></div>
        )}
        <ul className="st-list">
          {projects.map((item, index) => (
            <li key={item.id} className={`st-item ${item.is_active === false ? "is-off" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className="st-item-pic">{item.thumbnail ? <img src={item.thumbnail} alt="" /> : <span className="st-muted">{t("Chưa có ảnh")}</span>}</div>
              <div><h2>{item.title}</h2>{item.description && <p className="st-muted">{item.description}</p>}{item.is_active === false && <p className="st-muted">{t("Đang ẩn khỏi portfolio")}</p>}</div>
              <div className="st-row">
                <button type="button" className="st-btn st-icon" aria-label={t("Đưa {} lên", item.title)} disabled={!index || updating} onClick={() => move(index, -1)}><ArrowUp size={18} /></button>
                <button type="button" className="st-btn st-icon" aria-label={t("Đưa {} xuống", item.title)} disabled={index === projects.length - 1 || updating} onClick={() => move(index, 1)}><ArrowDown size={18} /></button>
                <button type="button" className="st-btn st-icon" aria-label={item.is_active === false ? t("Hiện {}", item.title) : t("Ẩn {}", item.title)} disabled={updating} onClick={() => attempt(update({ id: item.id, is_active: item.is_active === false }).unwrap(), t("Chưa đổi được"))}>{item.is_active === false ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                <button type="button" className="st-btn st-icon st-danger" aria-label={t("Xoá {}", item.title)} onClick={() => setRemoving(item)}><Trash2 size={18} /></button>
                <button type="button" className="st-btn st-small" onClick={() => setOpen({ id: item.id })}><Pencil size={15} />{t("Sửa")}</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {open === "new" && <ProjectForm order={projects.length} onClose={() => setOpen(null)} />}
      {open && open !== "new" && <EditProject id={open.id} onClose={() => setOpen(null)} />}
      {removing && (
        <Modal title={t("Xoá {}?", removing.title)} onClose={() => setRemoving(undefined)}>
          <p>{t("Dự án và ảnh của nó sẽ mất hẳn, không lấy lại được. Nếu chỉ muốn tạm giấu, hãy bấm nút ẩn.")}</p>
          <div className="st-row"><button type="button" className="st-btn" onClick={() => setRemoving(undefined)}>{t("Giữ lại")}</button>
            <button type="button" className="st-btn st-main" disabled={deleting} onClick={async () => { if (await attempt(remove(removing.id).unwrap(), t("Chưa xoá được dự án"))) setRemoving(undefined); }}>{t("Xoá dự án")}</button></div>
        </Modal>
      )}
    </div>
  );
}
