"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ImagePlus, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { templateDoc } from "@/utils/blockTemplate";
import { CountdownTimer } from "@/components/common/CountdownTimer";
import { LocalPicture, okImage } from "@/components/site/LocalPicture";
import { Tabs } from "@/components/site/Tabs";
import { Modal } from "@/components/site/Modal";
import { useAuthModal } from "@/context/AuthModalContext";
import { useGetMeQuery } from "@/store/queries/auth";
import { useChangeMyThemeMutation, useGetProfileQuery, useUpdateMyPortfolioMutation } from "@/store/queries/profile";
import { useGetAllTemplatesQuery, useGetOwnedTemplatesQuery } from "@/store/queries/templates";
import type { GetProfileResponse } from "@/types";
import { COLLECTIONS, type Collection, type DataField, type Row, type Values } from "./collections";
import { useCollection } from "./useCollection";
import { errorMessage } from "@/utils/errorMessage";
import { fullUrl } from "@/utils/links";
import { useT } from "@/i18n";

const INFO: DataField[] = [
  { key: "title", label: "Nghề hoặc chức danh", max: 191, placeholder: "Nhà thiết kế nhân vật", half: true },
  { key: "location", label: "Đang ở", max: 150, placeholder: "Đà Nẵng", half: true },
  { key: "bio", label: "Giới thiệu ngắn", kind: "area", placeholder: "Bạn làm gì, cho ai, và điều gì khiến bạn thích việc đó" },
  { key: "website", label: "Website", kind: "url" },
  { key: "github", label: "GitHub", kind: "url", half: true },
  { key: "linkedin", label: "LinkedIn", kind: "url", half: true },
];

const clean = (fields: DataField[], values: Values): Values =>
  Object.fromEntries(fields.filter((field) => field.kind !== "image").map((field) => [field.key, field.kind === "url" ? fullUrl((values[field.key] ?? "").trim()) : (values[field.key] ?? "").trim()]));

function DataForm({ fields, start, picture, submit, onSave }: { fields: DataField[]; start: Values; picture?: string | null; submit: string; onSave: (values: Values, image?: File) => Promise<unknown> }) {
  const t = useT();
  const [values, setValues] = useState(start);
  const [image, setImage] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    const ready = clean(fields, values);
    const missing = fields.find((field) => field.required && !ready[field.key]);
    if (missing) return setProblem(t("Bạn chưa điền {}", t(missing.label).toLowerCase()));
    if (ready.end_date && ready.end_date < ready.start_date) return setProblem(t("Ngày kết thúc phải sau ngày bắt đầu"));
    if (ready.expiration_date && ready.expiration_date < ready.issue_date) return setProblem(t("Ngày hết hạn phải sau ngày cấp"));
    setBusy(true);
    setProblem("");
    try {
      await onSave(ready, image);
    } catch (error) {
      setProblem(errorMessage(error, t("Chưa lưu được, bạn thử lại nhé")));
    }
    setBusy(false);
  };
  return (
    <form className="st-form st-pair" onSubmit={send} noValidate>
      {fields.map((field) => {
        const input = { className: "st-input", name: field.key, maxLength: field.max, value: values[field.key] ?? "", placeholder: (field.placeholder && t(field.placeholder)) ?? (field.kind === "url" ? "https://" : undefined), onChange: (event: { target: { value: string } }) => setValues((old) => ({ ...old, [field.key]: event.target.value })) };
        if (field.kind === "image") return (
          <div key={field.key} className="st-field"><span>{t(field.label)}</span>
            <div className="st-pics">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {image ? <div><LocalPicture file={image} /></div> : picture && <div><img src={picture} alt={t("Ảnh hiện tại")} /></div>}
              <label className="st-drop"><ImagePlus size={20} aria-hidden="true" />{image || picture ? t("Đổi ảnh") : t("Chọn ảnh")}<input type="file" name={field.key} accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file && okImage(file)) setImage(file); event.target.value = ""; }} /></label>
            </div>
          </div>
        );
        return (
          <label key={field.key} className={`st-field ${field.half ? "is-half" : ""}`}><span>{t(field.label)}</span>
            {field.kind === "area" ? <textarea {...input} rows={4} />
              : field.kind === "select" ? <select className={input.className} name={input.name} value={input.value} onChange={input.onChange}><option value="">{t("Không chọn")}</option>{field.options!.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}</select>
                : <input {...input} type={field.kind === "date" ? "date" : field.kind === "number" ? "number" : "text"} inputMode={field.kind === "url" ? "url" : undefined} {...(field.kind === "number" && { min: 0, max: 100 })} />}
          </label>
        );
      })}
      {problem && <p className="st-error" role="alert">{problem}</p>}
      <button className="st-btn st-main" disabled={busy}>{busy && <Loader2 size={17} className="st-spin" />}{busy ? t("Đang lưu") : submit}</button>
    </form>
  );
}

function CollectionSection({ collection, userId }: { collection: Collection; userId: string }) {
  const t = useT();
  const { rows, error, save, remove } = useCollection(collection.id, userId);
  const [open, setOpen] = useState<Row | "new" | null>(null);
  const [removing, setRemoving] = useState<Row>();
  const editing = open && open !== "new" ? open : undefined;
  const add = <button type="button" className="st-btn st-main" onClick={() => setOpen("new")}><Plus size={18} />{t("Thêm {}", t(collection.one))}</button>;
  return (
    <section className="st-section">
      <div className="st-between"><h2>{t(collection.name)}</h2>{!!rows?.length && add}</div>
      {!rows && <p role="status">{error ? errorMessage(error, t("Không tải được dữ liệu")) : t("Đang tải")}</p>}
      {rows && !rows.length && <div className="st-empty is-work"><p className="st-lead">{t(collection.empty)}</p>{add}</div>}
      <ul className="st-list">
        {rows?.map((row) => (
          <li key={row.id} className={`st-item ${row.image ? "" : "no-pic"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {row.image && <div className="st-item-pic"><img src={row.image} alt="" /></div>}
            <div><h3>{row.title}</h3>{row.sub && <p className="st-muted">{row.sub}</p>}</div>
            <div className="st-row">
              <button type="button" className="st-btn st-icon st-danger" aria-label={t("Xoá {}", row.title)} onClick={() => setRemoving(row)}><Trash2 size={18} /></button>
              <button type="button" className="st-btn st-small" aria-label={t("Sửa {}", row.title)} onClick={() => setOpen(row)}><Pencil size={15} />{t("Sửa")}</button>
            </div>
          </li>
        ))}
      </ul>
      {open && (
        <Modal title={t(editing ? "Sửa {}" : "Thêm {}", t(collection.one))} onClose={() => setOpen(null)}>
          <DataForm fields={collection.fields} start={editing?.values ?? {}} picture={editing?.image} submit={t("Lưu {}", t(collection.one))}
            onSave={async (values, image) => { await save(editing?.id, values, image); toast.success(t("Đã lưu {}", t(collection.one))); setOpen(null); }} />
        </Modal>
      )}
      {removing && (
        <Modal title={t("Xoá {}?", removing.title)} onClose={() => setRemoving(undefined)}>
          <p>{t("Mục này cũng biến khỏi portfolio của bạn và không lấy lại được.")}</p>
          <div className="st-row"><button type="button" className="st-btn" onClick={() => setRemoving(undefined)}>{t("Giữ lại")}</button>
            <button type="button" className="st-btn st-main" onClick={async () => {
              try {
                await remove(removing.id);
                setRemoving(undefined);
              } catch (problem) {
                toast.error(errorMessage(problem, t("Chưa xoá được")));
              }
            }}>{t("Xoá {}", t(collection.one))}</button></div>
        </Modal>
      )}
    </section>
  );
}

/** Trang kiểu cũ /portfolio/:id vẫn chạy cho ai đã gửi link đó đi */
function OldThemes({ userId, current }: { userId: string; current: string }) {
  const t = useT();
  const { data } = useGetAllTemplatesQuery();
  const { data: owned = [] } = useGetOwnedTemplatesQuery();
  const [change, { isLoading }] = useChangeMyThemeMutation();
  const themes = (data ?? []).filter((item) => item.is_active && !templateDoc(item));
  const apply = async (id: string) => {
    try {
      await change({ theme_id: id }).unwrap();
      toast.success(t("Đã đổi giao diện trang cũ"));
    } catch (error) {
      toast.error(errorMessage(error, t("Chưa đổi được giao diện")));
    }
  };
  return (
    <section className="st-section">
      <div className="st-between"><div><h2>{t("Trang kiểu cũ")}</h2><p className="st-lead">{t("Trang này có bố cục cố định. Muốn tự ghép khối, hãy dùng ")}<Link href="/manager/builder" className="st-link">{t("trình ghép")}</Link>.</p></div>
        <Link href={`/portfolio/${userId}`} target="_blank" className="st-btn">{t("Mở trang cũ")}</Link></div>
      {data && !themes.length && <p className="st-muted">{t("Hiện chưa có giao diện kiểu cũ nào để chọn.")}</p>}
      <ul className="st-list">
        {themes.map((item) => {
          const mine = owned.find((one) => one.id === item.id);
          return (
            <li key={item.id} className="st-item no-pic"><div><h3>{item.name}</h3>{item.description && <p className="st-muted">{item.description}</p>}{mine && <p className="st-muted">{t("Bạn sở hữu, còn hạn: ")}<CountdownTimer expiresAt={mine.expires_at} /></p>}</div>
              <div className="st-row"><Link href={`/portfolio/${userId}?themeId=${item.id}`} target="_blank" className="st-btn st-small">{t("Xem")}</Link>
                <button type="button" className="st-btn st-small" disabled={isLoading || current === item.id} onClick={() => apply(item.id)}>{current === item.id ? t("Đang dùng") : t("Dùng")}</button></div></li>
          );
        })}
      </ul>
    </section>
  );
}

function InfoSection({ profile }: { profile: GetProfileResponse }) {
  const t = useT();
  const [save] = useUpdateMyPortfolioMutation();
  const start = Object.fromEntries(INFO.map((field) => [field.key, String(profile[field.key as keyof GetProfileResponse] ?? "")]));
  return (
    <section className="st-section"><h2>{t("Thông tin chính")}</h2>
      <DataForm fields={INFO} start={start} submit={t("Lưu thông tin")} onSave={async (values) => { await save(values).unwrap(); toast.success(t("Đã lưu thông tin")); }} />
    </section>
  );
}

const NEW_PROFILE = {} as GetProfileResponse;
const linkTo = (id: string) => `/manager/portfolio?muc=${id}`;
const TABS = [["info", "Thông tin chính"], ...COLLECTIONS.map((item) => [item.id, item.name]), ["theme", "Trang kiểu cũ"]] as [string, string][];

function ProfileData() {
  const t = useT();
  const { data: me, isLoading: checking } = useGetMeQuery();
  const { openLogin } = useAuthModal();
  const saved = useGetProfileQuery(me?.id ?? "", { skip: !me });
  // Người mới chưa lưu gì thì server trả 404: mở form trống để điền
  const isNew = !!saved.error && "status" in saved.error && saved.error.status === 404;
  const profile = isNew ? NEW_PROFILE : saved.data;
  const wanted = useSearchParams().get("muc") ?? "";
  const tab = TABS.some(([id]) => id === wanted) ? wanted : "info";
  const collection = COLLECTIONS.find((item) => item.id === tab);

  if (!me) return (
    <div className="st-wrap st-page">{checking ? <p role="status">{t("Đang mở hồ sơ")}</p>
      : <div className="st-empty"><h1>{t("Đăng nhập để sửa hồ sơ")}</h1><button type="button" className="st-btn st-main" onClick={openLogin}>{t("Đăng nhập")}</button></div>}</div>
  );
  return (
    <div className="st-wrap st-page">
      <header><h1>{t("Dữ liệu hồ sơ")}</h1><p className="st-lead">{t("Sửa ở đây một lần, các khối trong portfolio tự đổi theo.")}</p></header>
      <div className="st-split">
        <Tabs label={t("Các mục hồ sơ")} current={linkTo(tab)} items={[...TABS.map(([id, name]) => [linkTo(id), name] as const), ["/manager/projects", t("Dự án")]]} />
        {collection ? <CollectionSection key={collection.id} collection={collection} userId={me.id} />
          : !profile ? <p role="status">{saved.error ? errorMessage(saved.error, t("Không tải được hồ sơ")) : t("Đang tải hồ sơ")}</p>
            : tab === "theme" ? <OldThemes userId={me.id} current={profile.theme_id ?? ""} /> : <InfoSection profile={profile} />}
      </div>
    </div>
  );
}

export default function PortfolioDataPage() {
  return <div className="st"><Suspense><ProfileData /></Suspense></div>;
}
