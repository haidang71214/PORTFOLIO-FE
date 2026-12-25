"use client";

import { useMemo, useState } from "react";
import { Search, Sparkles } from "@/components/site/icons";
import { BLOCK_TYPES, GROUPS, blockType, type BlockType, type Variant } from "../catalog";
import { PROFESSIONS, firstProps, suggestedFor } from "../professions";
import { demoProps } from "../templates";
import type { PageTheme } from "../types";
import { Thumb } from "./Thumb";
import { useT } from "@/i18n";

export interface Picked { type: string; variant: string }

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

export function CatalogPanel({ used, theme, onAdd, onGrab, onProfession }: {
  theme: PageTheme;
  /** Các mẫu đang có trên trang, dạng "loại/mẫu" */
  used: string;
  onAdd: (picked: Picked) => void;
  onGrab: (event: React.PointerEvent, picked: Picked, label: string) => void;
  onProfession: (id: string) => void;
}) {
  const t = useT();
  const profession = PROFESSIONS.find((item) => item.id === theme.profession);
  const [group, setGroup] = useState<string>(profession ? "goi-y" : GROUPS[0].id);
  const [query, setQuery] = useState("");
  const [movingOnly, setMovingOnly] = useState(false);
  const heroProps = useMemo(() => firstProps("hero", theme.profession), [theme.profession]);
  // Đổi màu trong bảng giao diện không cần vẽ lại cả danh mục từng nấc một
  const card = (type: BlockType, variant: Variant) => (
    <li key={`${type.id}-${variant.id}`}>
      <button type="button" className="ed-card" onClick={() => onAdd({ type: type.id, variant: variant.id })}
        onPointerDown={(event) => onGrab(event, { type: type.id, variant: variant.id }, `${t(type.name)}: ${t(variant.name)}`)}>
        <Thumb type={type.id} variant={variant.id} theme={theme} props={type.id === "hero" ? heroProps : demoProps(type.id)} />
        <span>{t(variant.name)}{variant.animated && <em>{t("động")}</em>}</span>
      </button>
    </li>
  );

  const words = plain(query.trim());
  const sections = useMemo(() => {
    const fits = (type: BlockType, variant: Variant) => (!movingOnly || variant.animated) && (!words || plain(`${type.name} ${variant.name} ${t(type.name)} ${t(variant.name)}`).includes(words));
    if (group === "goi-y" && !words && profession) {
      const seen = new Set(used.split(" "));
      const types = new Set([...seen].map((key) => key.split("/")[0]));
      const picks = suggestedFor(profession).filter(({ type, variant }) => {
        // Một trang chỉ cần một menu, một ảnh bìa và một chân trang
        if (["menu", "hero", "footer"].includes(type) && types.has(type)) return false;
        const key = `${type}/${variant}`;
        return !seen.has(key) && !!seen.add(key);
      });
      return [{ id: "goi-y", title: t("Hợp với nghề {}", t(profession.name).toLowerCase()), items: picks.flatMap((pick) => {
        const type = blockType(pick.type)!;
        const variant = type.variants.find((item) => item.id === pick.variant)!;
        return fits(type, variant) ? [{ type, variant }] : [];
      }) }];
    }
    return BLOCK_TYPES.filter((type) => words || type.group === group)
      .map((type) => ({ id: type.id, title: t(type.name), items: type.variants.filter((variant) => fits(type, variant)).map((variant) => ({ type, variant })) }))
      .filter((section) => section.items.length);
  }, [group, movingOnly, profession, t, used, words]);

  return (
    <div className="ed-panel-body">
      <label className="ed-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Tìm khối, ví dụ: dự án")} aria-label={t("Tìm khối")} /></label>
      <div className="ed-groups" role="group" aria-label={t("Nhóm khối")}>
        <button type="button" aria-pressed={group === "goi-y" && !words} onClick={() => { setGroup("goi-y"); setQuery(""); }}><Sparkles size={14} />{t("Gợi ý")}</button>
        {GROUPS.map((item) => <button key={item.id} type="button" aria-pressed={group === item.id && !words} onClick={() => { setGroup(item.id); setQuery(""); }}>{t(item.name)}</button>)}
      </div>
      <label className="ed-check"><input type="checkbox" checked={movingOnly} onChange={(event) => setMovingOnly(event.target.checked)} />{t("Chỉ mẫu có chuyển động")}</label>
      {group === "goi-y" && !words && (
        <label className="ed-field"><span className="ed-label">{t("Nghề của bạn")}</span>
          <select className="ed-input" value={profession?.id ?? ""} onChange={(event) => onProfession(event.target.value)}>
            <option value="" disabled>{t("Chọn nghề để xem gợi ý")}</option>
            {PROFESSIONS.map((item) => <option key={item.id} value={item.id}>{t(item.name)}</option>)}
          </select>
        </label>
      )}
      {sections.map((section) => (
        <section key={section.id}><h3 className="ed-h3">{section.title}</h3><ul className="ed-cards">{section.items.map(({ type, variant }) => card(type, variant))}</ul></section>
      ))}
      {!sections.length && (group !== "goi-y" || words) && <p className="ed-hint">{t("Không có khối nào khớp. Thử từ khác hoặc bỏ chọn ô chuyển động.")}</p>}
    </div>
  );
}
