"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Gift, ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { WhenNear } from "@/builder/editor/Thumb";
import { PageView } from "@/builder/PageView";
import { fromServer } from "@/builder/templates";
import type { PageDoc } from "@/builder/types";
import { LocalPicture, okImage } from "@/components/site/LocalPicture";
import { Modal } from "@/components/site/Modal";
import { Scaled } from "@/components/site/Preview";
import { MAJORS, majorName } from "@/constants/majors";
import { useGetMyPageQuery } from "@/store/queries/builder";
import { useAdminCreateTemplateMutation, useAdminDeleteTemplateMutation, useAdminGrantTemplateMutation, useAdminUpdateTemplateMutation, useGetAllTemplatesQuery } from "@/store/queries/templates";
import type { ThemeTemplate } from "@/types";
import { Choice, ListState, matches, SearchBox, Submit } from "../_components/parts";
import { errorMessage } from "@/utils/errorMessage";
import { getLocale, localeTag, useT } from "@/i18n";

const slugOf = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const majorOf = (item: ThemeTemplate) => item.target_major ?? "other";

/** Component tự vẽ chỉ có trong kho của người vẽ, mang sang trang khác sẽ hỏng nên bỏ ra */
const shareable = (doc: PageDoc): PageDoc => ({ ...doc, blocks: doc.blocks.filter((block) => block.type !== "custom") });

function TemplateForm({ item, taken, onClose }: { item?: ThemeTemplate; taken: string[]; onClose: () => void }) {
  const t = useT();
  const ready = !!item && !!fromServer(item);
  const [form, setForm] = useState({ name: item?.name ?? "", slug: item?.slug ?? "", description: item?.description ?? "", major: item ? majorOf(item) : "it", price: String(Number(item?.price ?? 0)), active: item?.is_active ?? true });
  const [ownSlug, setOwnSlug] = useState(!!item);
  const [useBlocks, setUseBlocks] = useState(!ready);
  const [images, setImages] = useState<File[]>([]);
  const [problem, setProblem] = useState("");
  const { data: page, isLoading } = useGetMyPageQuery();
  const [create, creating] = useAdminCreateTemplateMutation();
  const [update, updating] = useAdminUpdateTemplateMutation();
  const doc = useMemo(() => page && shareable(page.draft), [page]);
  const dropped = page && doc ? page.draft.blocks.length - doc.blocks.length : 0;
  const takeBlocks = useBlocks && !!doc?.blocks.length;
  const set = (key: "description" | "price") => (event: { target: { value: string } }) => setForm((old) => ({ ...old, [key]: event.target.value }));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const name = form.name.trim();
    const slug = slugOf(form.slug);
    const price = Number(form.price || 0);
    if (!name || !slug) return setProblem(t("Mẫu cần có tên và đường dẫn"));
    if (taken.includes(slug)) return setProblem(t("Đường dẫn này đã có mẫu khác dùng"));
    if (!Number.isInteger(price) || price < 0 || price > 99_999_999) return setProblem(t("Giá phải là số tiền nguyên, từ 0 đến 99.999.999 đồng"));
    if (!item && !takeBlocks) return setProblem(t("Mẫu mới cần có khối. Hãy ghép trang của bạn trước, rồi quay lại đây."));
    setProblem("");
    const body = { name, slug, description: form.description.trim(), targetMajor: form.major, price, isActive: form.active, images, ...(takeBlocks && { defaultConfig: JSON.stringify(doc) }) };
    try {
      if (item) await update({ id: item.id, body }).unwrap();
      else await create(body).unwrap();
      toast.success(t("Đã lưu mẫu"));
      onClose();
    } catch (error) {
      setProblem(errorMessage(error, t("Chưa lưu được mẫu")));
    }
  };
  return (
    <Modal title={item ? t("Sửa mẫu") : t("Thêm mẫu")} onClose={onClose}>
      <form className="st-form" onSubmit={save} noValidate>
        <label className="st-field"><span>{t("Tên mẫu")}</span><input className="st-input" name="name" maxLength={100} value={form.name} onChange={(event) => setForm((old) => ({ ...old, name: event.target.value, slug: ownSlug ? old.slug : slugOf(event.target.value) }))} /></label>
        <label className="st-field"><span>{t("Đường dẫn")}</span><input className="st-input" name="slug" maxLength={100} value={form.slug} onChange={(event) => { setOwnSlug(true); setForm((old) => ({ ...old, slug: event.target.value })); }} /></label>
        <label className="st-field"><span>{t("Mô tả ngắn")}</span><textarea className="st-input" name="description" rows={2} value={form.description} onChange={set("description")} /></label>
        <div className="st-field"><span>{t("Ngành")}</span><Choice label={t("Ngành")} value={form.major} onChange={(major) => setForm((old) => ({ ...old, major }))} options={MAJORS} /></div>
        <label className="st-field"><span>{t("Giá, đồng")}</span><input className="st-input" name="price" inputMode="numeric" value={form.price} onChange={set("price")} /><span className="st-muted">{t("Mẫu có giá sẽ hiện chữ Sắp có cho tới khi mở thanh toán.")}</span></label>
        <div className="st-field"><span>{t("Các khối trong mẫu")}</span>
          {isLoading ? <p className="st-muted">{t("Đang đọc trang của bạn")}</p> : doc?.blocks.length
            ? <label className="ad-check"><input type="checkbox" name="blocks" checked={useBlocks} onChange={(event) => setUseBlocks(event.target.checked)} /><span>{t("{} {} khối từ trang tôi đang ghép", ready ? t("Thay bằng") : t("Lấy"), doc.blocks.length)}{dropped > 0 && <span className="st-muted">{t("Bỏ lại {} component tự vẽ, vì người khác không mở được.", dropped)}</span>}</span></label>
            : <p className="st-muted">{t("Trang của bạn chưa có khối nào. ")}<Link className="st-link" href="/manager/builder">{t("Mở trình ghép")}</Link></p>}
        </div>
        <div className="st-field"><span>{t("Ảnh giới thiệu thêm")}</span>
          <ul className="st-pics">
            {images.map((file, index) => <li key={`${file.name}-${index}`}><LocalPicture file={file} /></li>)}
            <li className="st-drop"><ImagePlus size={20} aria-hidden="true" />{t("Thêm ảnh")}<input type="file" aria-label={t("Thêm ảnh giới thiệu")} multiple accept="image/*" onChange={(event) => { const files = [...event.target.files ?? []].filter(okImage); setImages((old) => [...old, ...files]); event.target.value = ""; }} /></li>
          </ul>
        </div>
        <label className="ad-check"><input type="checkbox" name="active" checked={form.active} onChange={(event) => setForm((old) => ({ ...old, active: event.target.checked }))} /><span>{t("Hiện cho người dùng")}</span></label>
        {problem && <p className="st-error" role="alert">{problem}</p>}
        <Submit busy={creating.isLoading || updating.isLoading}>{t("Lưu mẫu")}</Submit>
      </form>
    </Modal>
  );
}

const TERMS = [["", "Không hết hạn"], ["30", "30 ngày"], ["90", "90 ngày"], ["365", "1 năm"], ["custom", "Chọn ngày"]] as const;

function GrantForm({ item, onClose }: { item: ThemeTemplate; onClose: () => void }) {
  const t = useT();
  const [email, setEmail] = useState("");
  const [term, setTerm] = useState("");
  const [date, setDate] = useState("");
  const [problem, setProblem] = useState("");
  const [grant, { isLoading }] = useAdminGrantTemplateMutation();
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return setProblem(t("Nhập email của người nhận"));
    // Hết hạn vào cuối ngày đã chọn, theo giờ của người đang bấm
    const until = term === "custom" ? new Date(`${date}T23:59:59`) : new Date(Date.now() + Number(term) * 86_400_000);
    if (term && !(+until > Date.now())) return setProblem(t("Ngày hết hạn phải ở sau hôm nay"));
    setProblem("");
    try {
      await grant({ email: email.trim(), themeId: item.id, expiresAt: term ? until.toISOString() : null }).unwrap();
      toast.success(t("Đã tặng mẫu cho {}", email.trim()));
      onClose();
    } catch (error) {
      setProblem(errorMessage(error, t("Chưa tặng được mẫu")));
    }
  };
  return (
    <Modal title={t("Tặng {}", item.name)} onClose={onClose}>
      <form className="st-form" onSubmit={save} noValidate>
        <label className="st-field"><span>{t("Email người nhận")}</span><input className="st-input" type="email" name="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <div className="st-field"><span>{t("Thời hạn")}</span><Choice label={t("Thời hạn")} value={term} onChange={setTerm} options={TERMS} /></div>
        {term === "custom" && <label className="st-field"><span>{t("Dùng tới hết ngày")}</span><input className="st-input" type="date" name="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>}
        {problem && <p className="st-error" role="alert">{problem}</p>}
        <Submit busy={isLoading}>{t("Tặng mẫu")}</Submit>
      </form>
    </Modal>
  );
}

function Picture({ item }: { item: ThemeTemplate }) {
  const t = useT();
  const page = useMemo(() => fromServer(item), [item]);
  const images = item.preview_images as string[] | null;
  if (page) return <WhenNear className="st-item-pic ad-shot"><span inert aria-hidden="true"><Scaled width={1100}><PageView doc={{ ...page.doc, blocks: page.doc.blocks.slice(0, 2) }} data={page.data} mode="thumb" /></Scaled></span></WhenNear>;
  // eslint-disable-next-line @next/next/no-img-element
  return <div className="st-item-pic">{images?.[0] ? <img src={images[0]} alt="" /> : <span className="st-muted">{t("Chưa có ảnh")}</span>}</div>;
}

export default function AdminTemplatesPage() {
  const t = useT();
  const { data = [], isLoading, error: failure, refetch } = useGetAllTemplatesQuery();
  const [query, setQuery] = useState("");
  const [major, setMajor] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState<{ kind: "form"; item?: ThemeTemplate } | { kind: "grant" | "remove"; item: ThemeTemplate }>();
  const [remove, { isLoading: removing }] = useAdminDeleteTemplateMutation();
  const close = () => setOpen(undefined);
  const found = data.filter((one) => matches(query, one.name, one.slug) && (!major || majorOf(one) === major) && (!status || one.is_active === (status === "on")));

  const confirmRemove = async (item: ThemeTemplate) => {
    try {
      await remove(item.id).unwrap();
      toast.success(t("Đã xoá mẫu"));
      close();
    } catch (error) {
      toast.error(errorMessage(error, t("Chưa xoá được mẫu")));
    }
  };
  return <>
    <header className="st-between"><div><h1>{t("Mẫu")}</h1><p className="st-lead">{t("Ghép trang của bạn trong trình ghép, rồi lưu nó thành mẫu ở đây.")}</p></div><button type="button" className="st-btn st-main" onClick={() => setOpen({ kind: "form" })}><Plus size={18} />{t("Thêm mẫu")}</button></header>
    <div className="ad-filter">
      <SearchBox label={t("Tìm theo tên hoặc đường dẫn")} value={query} onChange={setQuery} />
      <Choice label={t("Lọc ngành")} value={major} onChange={setMajor} all={t("Mọi ngành")} options={MAJORS} />
      <Choice label={t("Lọc trạng thái")} value={status} onChange={setStatus} all={t("Mọi trạng thái")} options={[["on", t("Đang hiện")], ["off", t("Đang ẩn")]]} />
    </div>
    <ListState loading={isLoading} error={failure} empty={!found.length && (data.length ? t("Không có mẫu nào khớp") : t("Chưa có mẫu nào trên máy chủ. Các mẫu miễn phí đi kèm app vẫn luôn có trong kho."))} retry={refetch}>
      <ul className="st-list">{found.map((item) => (
        <li key={item.id} className={`st-item ${item.is_active ? "" : "is-off"}`}>
          <Picture item={item} />
          <div>
            <h3>{item.name}</h3>
            <p className="st-muted">{t(majorName(majorOf(item)))}, {Number(item.price) > 0 ? t("{} đồng", Number(item.price).toLocaleString(localeTag(getLocale()))) : t("miễn phí")}{!item.is_active && t(", đang ẩn")}</p>
            {!fromServer(item) && <p className="st-muted">{t("Giao diện kiểu cũ, chưa có khối nên không nằm trong kho mẫu")}</p>}
          </div>
          <div className="st-row">
            <button type="button" className="st-btn st-icon" aria-label={t("Tặng {}", item.name)} onClick={() => setOpen({ kind: "grant", item })}><Gift size={18} /></button>
            <button type="button" className="st-btn st-icon st-danger" aria-label={t("Xoá {}", item.name)} onClick={() => setOpen({ kind: "remove", item })}><Trash2 size={18} /></button>
            <button type="button" className="st-btn st-small" onClick={() => setOpen({ kind: "form", item })}><Pencil size={15} />{t("Sửa")}</button>
          </div>
        </li>
      ))}</ul>
    </ListState>
    {open?.kind === "form" && <TemplateForm item={open.item} taken={data.filter((one) => one.id !== open.item?.id).map((one) => one.slug)} onClose={close} />}
    {open?.kind === "grant" && <GrantForm item={open.item} onClose={close} />}
    {open?.kind === "remove" && (
      <Modal title={t("Xoá {}?", open.item.name)} onClose={close}>
        <p>{t("Mẫu và ảnh của nó sẽ mất hẳn. Trang người khác đã ghép từ mẫu này vẫn giữ nguyên.")}</p>
        <div className="st-row"><button type="button" className="st-btn" onClick={close}>{t("Giữ lại")}</button><button type="button" className="st-btn st-main" disabled={removing} onClick={() => confirmRemove(open.item)}>{t("Xoá mẫu")}</button></div>
      </Modal>
    )}
  </>;
}
