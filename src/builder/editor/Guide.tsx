"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check, ImagePlus, LifeBuoy, Loader2, X } from "@/components/site/icons";
import { toast } from "sonner";
import { useUpdateMeMutation } from "@/store/queries/auth";
import { useUpdateMyPortfolioMutation } from "@/store/queries/profile";
import { PROFESSIONS, majorToProfession } from "../professions";
import { SAMPLE_DATA } from "../sample";
import type { PortfolioData } from "../types";
import { Thumb } from "./Thumb";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

const samples = new Map<string, PortfolioData>();
const sampleFor = (title: string) => {
  if (!samples.has(title)) samples.set(title, { ...SAMPLE_DATA, owner: { ...SAMPLE_DATA.owner, title } });
  return samples.get(title);
};

/** Bước 1: chọn nghề, có ngay trang mẫu */
export function ProfessionPicker({ major, onPick, onSkip, onHelp, children }: { major: string; onPick: (id: string) => void; onSkip: () => void; onHelp: () => void; children?: ReactNode }) {
  const t = useT();
  const guess = majorToProfession[major];
  const items = [...PROFESSIONS].sort((a, b) => Number(b.id === guess) - Number(a.id === guess));
  return (
    <div className="ed-start">
      <header>
        <h1>{t("Bạn làm nghề gì?")}</h1>
        <p>{t("Chọn một nghề để có ngay trang mẫu. Mọi thứ đều đổi lại được sau.")}</p>
        <div className="ed-row">
          <button type="button" className="ed-btn" onClick={onSkip}>{t("Bắt đầu từ trang trống")}</button>
          <button type="button" className="ed-btn ed-help" aria-pressed={!!children} onClick={onHelp}><LifeBuoy size={16} /><span>{t("Hướng dẫn")}</span></button>
        </div>
      </header>
      <ul>
        {items.map((item) => {
          const [type, variant, props] = item.page.find(([id]) => id === "hero")!;
          return (
            <li key={item.id}><button type="button" onClick={() => onPick(item.id)}>
              <Thumb type={type} variant={variant} theme={item.theme} props={props} data={sampleFor(item.name)} />
              <strong>{t(item.name)}</strong><small>{t(item.hint)}</small>
            </button></li>
          );
        })}
      </ul>
      {children}
    </div>
  );
}

export type Owner = PortfolioData["owner"];

/** Bước 2: vài thông tin chính, trang bên cạnh đổi theo khi gõ */
export function OwnerForm({ owner, onType, onDone }: { owner: Owner; onType: (draft: Partial<Owner>) => void; onDone: () => void }) {
  const t = useT();
  const [form, setForm] = useState({ username: owner.username, title: owner.title ?? "", bio: owner.bio ?? "" });
  const [photo, setPhoto] = useState<File | null>(null);
  const preview = useRef("");
  const [updateMe, me] = useUpdateMeMutation();
  const [updatePortfolio, portfolio] = useUpdateMyPortfolioMutation();
  const set = (patch: Partial<typeof form>) => {
    setForm({ ...form, ...patch });
    onType(patch);
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      if (photo || form.username.trim() !== owner.username) await updateMe({ username: form.username.trim(), ...(photo && { images: photo }) }).unwrap();
      await updatePortfolio({ title: form.title.trim(), bio: form.bio.trim() }).unwrap();
      onDone();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const busy = me.isLoading || portfolio.isLoading;
  return (
    <form className="ed-owner" onSubmit={save}>
      <label className="ed-field"><span className="ed-label">{t("Tên")}</span><input className="ed-input" required value={form.username} onChange={(event) => set({ username: event.target.value })} /></label>
      <label className="ed-field"><span className="ed-label">{t("Nghề nghiệp")}</span><input className="ed-input" required placeholder={t("Ví dụ: Nhà thiết kế nhân vật")} value={form.title} onChange={(event) => set({ title: event.target.value })} /></label>
      <label className="ed-field"><span className="ed-label">{t("Giới thiệu ngắn")}</span><textarea className="ed-input" required rows={3} placeholder={t("Bạn giỏi việc gì, muốn làm việc với ai")} value={form.bio} onChange={(event) => set({ bio: event.target.value })} /></label>
      <label className="ed-field"><span className="ed-label">{t("Ảnh của bạn, chưa có thì bỏ qua")}</span><span className="ed-file"><ImagePlus size={18} />{photo ? photo.name : t("Chọn ảnh")}</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
        const file = event.target.files?.[0] ?? null;
        URL.revokeObjectURL(preview.current);
        preview.current = file ? URL.createObjectURL(file) : "";
        setPhoto(file);
        onType({ images_url: preview.current || owner.images_url });
      }} /></label>
      <button className="ed-btn ed-main" disabled={busy}>{busy && <Loader2 size={16} className="ed-spin" />}{t("Lưu và tiếp tục")}</button>
    </form>
  );
}

export interface GuideStep { id: string; name: string; hint: string; done: boolean; action?: { label: string; run: () => void } }

export function GuideDock({ steps, owner, onType, onOwnerSaved, onClose }: {
  steps: GuideStep[];
  owner: Owner;
  onType: (draft: Partial<Owner>) => void;
  onOwnerSaved: () => void;
  onClose: () => void;
}) {
  const t = useT();
  const current = steps.find((step) => !step.done);
  return (
    <section className="ed-guide" aria-label={t("Hướng dẫn cho người mới")}>
      <header>
        <h2>{current ? t("Bước {} trên {}", steps.indexOf(current) + 1, steps.length) : t("Xong rồi, bạn đã có portfolio")}</h2>
        <button type="button" className="ed-icon" aria-label={t("Đóng hướng dẫn")} onClick={onClose}><X size={18} /></button>
      </header>
      <div className="ed-grow" style={{ "--stage": Math.min(4, steps.filter((step) => step.done).length) } as CSSProperties} aria-hidden="true" />
      <ol>
        {steps.map((step) => (
          <li key={step.id} className={step.done ? "is-done" : step === current ? "is-now" : ""} aria-current={step === current ? "step" : undefined}>
            <i>{step.done && <Check size={13} />}</i>
            <div>
              <strong>{step.name}</strong>
              {step === current && <>
                <p>{step.hint}</p>
                {step.id === "info" && <OwnerForm owner={owner} onType={onType} onDone={onOwnerSaved} />}
                {step.action && <button type="button" className="ed-btn ed-main" onClick={step.action.run}>{step.action.label}</button>}
              </>}
            </div>
          </li>
        ))}
      </ol>
      {current ? <button type="button" className="ed-quiet" onClick={onClose}>{t("Bỏ qua, tôi tự làm")}</button> : <p className="ed-hint">{t("Cần chỉ lại từng bước thì bấm nút Hướng dẫn ở thanh trên.")}</p>}
    </section>
  );
}
