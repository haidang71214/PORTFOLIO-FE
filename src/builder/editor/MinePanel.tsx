"use client";

import { useMemo, useRef, useState } from "react";
import { FileUp, Images, Loader2, Pencil, PenTool, Plus, Trash2 } from "@/components/site/icons";
import { toast } from "sonner";
import { useDeleteComponentMutation, useUploadComponentMutation } from "@/store/queries/builder";
import type { CustomComponent, PageTheme } from "../types";
import { Designer } from "./Designer";
import { SceneMaker } from "./SceneMaker";
import { Thumb } from "./Thumb";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

export function MinePanel({ components, theme, used, onAdd }: {
  components: CustomComponent[];
  theme: PageTheme;
  used: Set<string>;
  onAdd: (id: string) => void;
}) {
  const t = useT();
  const file = useRef<HTMLInputElement>(null);
  const [drawing, setDrawing] = useState<CustomComponent | "new" | "scene" | null>(null);
  const [asking, setAsking] = useState("");
  const [upload, uploading] = useUploadComponentMutation();
  const [remove] = useDeleteComponentMutation();
  const scene = drawing === "scene" || (typeof drawing === "object" && !!drawing?.design?.scene);
  const Maker = scene ? SceneMaker : Designer;
  const byId = useMemo(() => Object.fromEntries(components.map((item) => [item.id, item])), [components]);
  const send = async (picked: File) => {
    if (picked.size > 5 * 1024 * 1024) return toast.error(t("File nặng hơn 5 MB. Bạn giảm dung lượng rồi tải lại nhé."));
    try {
      const made = await upload({ file: picked, name: picked.name.replace(/\.[^.]+$/, "").slice(0, 80) || t("Hình của tôi") }).unwrap();
      onAdd(made.id);
    } catch (error) {
      toast.error(errorMessage(error, t("Chưa tải được file này")));
    }
  };
  return (
    <div className="ed-panel-body">
      <p className="ed-hint">{t("Tự vẽ, ghép một cảnh từ mảnh tranh, hoặc tải file SVG, PNG, JPG, WebP lên, rồi đặt vào trang như mọi khối khác. Cảnh đã ghép còn dùng được làm ảnh bìa ở các khối có ảnh.")}</p>
      <div className="ed-row">
        <button type="button" className="ed-btn" onClick={() => setDrawing("new")}><PenTool size={16} />{t("Vẽ mới")}</button>
        <button type="button" className="ed-btn" onClick={() => setDrawing("scene")}><Images size={16} />{t("Ghép cảnh")}</button>
        <button type="button" className="ed-btn" disabled={uploading.isLoading} onClick={() => file.current?.click()}>{uploading.isLoading ? <Loader2 size={16} className="ed-spin" /> : <FileUp size={16} />}{t("Tải file lên")}</button>
        <input ref={file} type="file" hidden accept="image/svg+xml,image/png,image/jpeg,image/webp" onChange={(event) => {
          const picked = event.target.files?.[0];
          event.target.value = "";
          if (picked) send(picked);
        }} />
      </div>
      <ul className="ed-mine">
        {components.map((item) => (
          <li key={item.id}>
            <Thumb type="custom" variant="full" theme={theme} props={{ componentId: item.id }} components={byId} />
            <strong>{item.name}</strong>
            {asking === item.id ? (
              <div className="ed-ask">
                <p>{used.has(item.id) ? t("Trang đang dùng hình này. Xoá thì khối đó sẽ trống.") : t("Xoá hẳn hình này?")}</p>
                <button type="button" className="ed-btn ed-danger" onClick={() => remove(item.id).unwrap().then(() => setAsking(""), (error) => toast.error(errorMessage(error)))}>{t("Xoá")}</button>
                <button type="button" className="ed-btn" onClick={() => setAsking("")}>{t("Giữ lại")}</button>
              </div>
            ) : (
              <div className="ed-row">
                <button type="button" className="ed-btn" onClick={() => onAdd(item.id)}><Plus size={16} />{t("Thêm vào trang")}</button>
                {item.kind === "DESIGN" && <button type="button" className="ed-icon" aria-label={t("Vẽ tiếp {}", item.name)} onClick={() => setDrawing(item)}><Pencil size={16} /></button>}
                <button type="button" className="ed-icon" aria-label={t("Xoá {}", item.name)} onClick={() => setAsking(item.id)}><Trash2 size={16} /></button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {drawing && <Maker component={typeof drawing === "string" ? null : drawing} theme={theme} onClose={() => setDrawing(null)} onSaved={(made) => { setDrawing(null); if (typeof drawing === "string") onAdd(made.id); }} />}
    </div>
  );
}
