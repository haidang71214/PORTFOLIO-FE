"use client";

import { useRef, useState, useLayoutEffect } from "react";
import { Check, Copy, ExternalLink, Loader2, X } from "@/components/site/icons";
import { toast } from "sonner";
import { isLocal, useSiteAddress } from "@/utils/siteAddress";
import { Takeaway } from "./Takeaway";
import { useSavePageSettingsMutation } from "@/store/queries/builder";
import type { EditorPage } from "../types";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

/** Cửa sổ dùng thẻ dialog có sẵn của trình duyệt: giữ focus bên trong, Esc để đóng */
export function Dialog({ title, onClose, children, className = "" }: { title: string; onClose: () => void; children: React.ReactNode; className?: string }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  // Đóng trước khi thẻ bị gỡ, để focus về lại nút đã mở nó
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={ref} className={`ed-dialog ${className}`} aria-label={title} onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === ref.current) onClose(); }}>
      <div className="ed-dialog-in">
        <header><h2>{title}</h2><button type="button" className="ed-icon" aria-label={t("Đóng")} onClick={onClose}><X size={18} /></button></header>
        {children}
      </div>
    </dialog>
  );
}

export function PublishDialog({ page, empty, sample, onPublish, onClose, onCopied }: { page: EditorPage; /** Tên các khối chưa có dữ liệu, người xem sẽ không thấy */ empty: string[]; /** Tên các khối còn câu mẫu */ sample: string[]; onPublish: () => Promise<unknown>; onClose: () => void; onCopied: () => void }) {
  const t = useT();
  const [slug, setSlug] = useState(page.slug);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState("");
  const [saveSettings] = useSavePageSettingsMutation();
  const address = useSiteAddress();
  const link = page.domain ? `https://${page.domain}` : `${address}/p/${page.slug}`;
  const local = isLocal(link);
  const live = !!page.publishedAt;

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    setProblem("");
    try {
      await work();
      toast.success(done);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : errorMessage(error));
    }
    setBusy(false);
  };
  const rename = () => saveSettings({ slug }).unwrap();
  const publish = () => run(async () => {
    if (slug !== page.slug) await rename();
    await onPublish();
  }, live ? t("Đã xuất bản bản mới") : t("Portfolio đã lên, giờ gửi link được rồi"));
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      onCopied();
    } catch {
      setProblem(t("Trình duyệt không cho chép tự động. Bạn bôi đen link rồi chép nhé."));
    }
  };

  return (
    <Dialog title={!live ? t("Xuất bản portfolio") : page.isPublic ? t("Portfolio đang công khai") : t("Link đang tắt")} onClose={onClose}>
      <div className="ed-field">
        <label className="ed-label" htmlFor="ed-slug">{t("Tên link")}</label>
        <div className="ed-slug"><span>/p/</span><input id="ed-slug" value={slug} onChange={(event) => setSlug(event.target.value.toLowerCase())} spellCheck={false} />
          {live && slug !== page.slug && <button type="button" className="ed-btn" disabled={busy} onClick={() => run(rename, t("Đã đổi tên link"))}>{t("Đổi")}</button>}</div>
        {live && slug !== page.slug && <p className="ed-warn">{t("Đổi tên xong, link cũ sẽ không mở được nữa.")}</p>}
      </div>
      {live && <>
        <div className="ed-link"><input readOnly value={link} aria-label={t("Link portfolio")} onFocus={(event) => event.target.select()} />
          <button type="button" className="ed-btn" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? t("Đã chép") : t("Chép link")}</button>
          <a className="ed-btn" href={link} target="_blank" rel="noopener"><ExternalLink size={16} />{t("Mở thử")}</a></div>
        <label className="ed-check"><input type="checkbox" checked={page.isPublic} disabled={busy} onChange={(event) => { const isPublic = event.target.checked; run(() => saveSettings({ isPublic }).unwrap(), isPublic ? t("Link đã bật") : t("Link đã tắt, người ngoài không mở được")); }} />{t("Ai có link cũng xem được")}</label>
        {page.isPublic && <Takeaway slug={page.slug} link={link} local={local} />}
      </>}
      {empty.length > 0 && <p className="ed-note">{t("Người xem chưa thấy {} {} vì phần đó chưa có mục nào.", empty.length > 1 ? t("các khối") : t("khối"), empty.join(", "))}</p>}
      {sample.length > 0 && <p className="ed-note">{t("Còn câu mẫu ở: {}. Người xem sẽ đọc thấy, bạn thay bằng nội dung của mình nhé.", sample.join(", "))}</p>}
      {local && <p className="ed-hint">{t("Web đang chạy trên máy này, nên link chỉ mở được ở máy này cho tới khi đưa web lên mạng.")}</p>}
      {problem && <p className="ed-warn" role="alert">{problem}</p>}
      <button type="button" className="ed-btn ed-main" disabled={busy} onClick={publish}>{busy && <Loader2 size={16} className="ed-spin" />}{live ? t("Xuất bản bản đang sửa") : t("Xuất bản")}</button>
      <p className="ed-hint">{t("Người xem chỉ thấy bản đã xuất bản. Bạn sửa tiếp thoải mái, bấm lại nút này khi muốn đưa lên.")}</p>
    </Dialog>
  );
}
