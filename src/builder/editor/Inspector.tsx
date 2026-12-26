"use client";

import { useState } from "react";
import { ChevronDown, Play, X } from "@/components/site/icons";
import Link from "next/link";
import { replayMotion } from "../BlockMotion";
import { blockType, fieldsOf } from "../catalog";
import { isAnimated, motionSays } from "../motions";
import type { Block, CustomComponent, PageTheme, PortfolioData, PropValue } from "../types";
import { FieldInput } from "./Fields";
import { Thumb } from "./Thumb";
import { useT } from "@/i18n";

export function Inspector({ block, theme, data, components, onVariant, onProp, onClose, onData }: {
  block: Block;
  theme: PageTheme;
  data: PortfolioData;
  components: CustomComponent[];
  onVariant: (id: string) => void;
  onProp: (key: string, value: PropValue) => void;
  onClose: () => void;
  onData: () => void;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const type = blockType(block.type);
  if (!type) return null;
  const variant = type.variants.find((item) => item.id === block.variant) ?? type.variants[0];
  const { on, born } = isAnimated(block, theme.animate);
  return (
    <aside className="ed-inspector" aria-label={t("Sửa khối {}", t(type.name))}>
      <header><h2>{t(type.name)}</h2><button type="button" className="ed-icon" aria-label={t("Đóng bảng sửa")} onClick={onClose}><X size={18} /></button></header>
      <div className="ed-panel-body">
        <div className="ed-field">
          <button type="button" className="ed-variant" aria-expanded={open} onClick={() => setOpen(!open)}><span><small>{t("Kiểu")}</small>{t(variant.name)}</span><ChevronDown size={18} /></button>
          {open && (
            <ul className="ed-cards">
              {type.variants.map((item) => (
                <li key={item.id}>
                  <button type="button" className="ed-card" aria-pressed={item.id === variant.id} onClick={() => onVariant(item.id)}>
                    <Thumb type={type.id} variant={item.id} theme={theme} props={block.props} data={type.source && data[type.source].length ? data : undefined} components={Object.fromEntries(components.map((one) => [one.id, one]))} />
                    <span>{t(item.name)}{item.animated && <em>{t("động")}</em>}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="ed-motion">
          <label className="ed-switch"><input type="checkbox" role="switch" checked={on} onChange={(event) => onProp("animate", event.target.checked ? "on" : "off")} /><span>Animation</span></label>
          <p className="ed-hint">{born ? t("Mẫu này vốn đã động. Tắt đi thì nó đứng yên.") : t(motionSays(type.id) ?? "Chữ hiện dần theo dòng đọc.")}</p>
          {on && !born && <button type="button" className="ed-btn" onClick={() => replayMotion(block.id)}><Play size={16} />{t("Xem lại")}</button>}
        </div>
        {type.source && (
          <p className="ed-note">{t("Khối này lấy dữ liệu từ hồ sơ của bạn ({} mục). ", data[type.source].length)}<Link href={type.source === "projects" ? "/manager/projects" : `/manager/portfolio?muc=${type.source}`} target="_blank" onClick={onData}>{t("Sửa dữ liệu")}</Link></p>
        )}
        {fieldsOf(type).map((field) => <FieldInput key={`${block.id}-${field.key}`} field={field} props={block.props} components={components} onChange={(value) => onProp(field.key, value)} />)}
      </div>
    </aside>
  );
}
