"use client";

import { useState } from "react";
import { ChevronDown, Play, X } from "@/components/site/icons";
import Link from "next/link";
import { replayMotion } from "../BlockMotion";
import { useReduced } from "../blocks/base";
import { blockType, fieldsOf, type DataSource } from "../catalog";
import { isAnimated, motionSays } from "../motions";
import { blockData, entriesOf, entryFields, hasOwn, isBare } from "../own";
import type { Block, CustomComponent, PageTheme, PortfolioData, PropValue } from "../types";
import { FieldInput } from "./Fields";
import { Thumb } from "./Thumb";
import { useT } from "@/i18n";

/** Danh sách của khối, sửa ở đây không đụng tới hồ sơ */
function Entries({ block, source, data, components, onProp, onData }: { block: Block; source: DataSource; data: PortfolioData; components: CustomComponent[]; onProp: (key: string, value?: PropValue) => void; onData: () => void }) {
  const t = useT();
  const fields = entryFields(source);
  const entries = entriesOf(block, source, data);
  const count = data[source].length;
  // Chưa có mục nào thì mở sẵn một mục trống để gõ luôn
  const shown = entries.length ? entries : [Object.fromEntries(fields.map(({ key }) => [key, ""]))];
  return (
    <>
      {!hasOwn(block) && count > 0
        ? <p className="ed-note">{t("Đang lấy {} mục từ hồ sơ. Sửa ở đây thì chỉ trang này đổi, hồ sơ giữ nguyên.", count)} <Link href={source === "projects" ? "/manager/projects" : `/manager/portfolio?muc=${source}`} target="_blank" onClick={onData}>{t("Mở hồ sơ")}</Link></p>
        : <p className="ed-hint">{t("Nhập thẳng ở đây, hồ sơ của bạn không bị đổi.")}</p>}
      <FieldInput field={{ key: "own", label: "Các mục", kind: "list", fields }} props={{ own: shown }} components={components} onChange={(value) => onProp("own", value)} />
      {hasOwn(block) && count > 0 && <button type="button" className="ed-btn" onClick={() => onProp("own")}>{t("Lấy lại từ hồ sơ ({} mục)", count)}</button>}
    </>
  );
}

export function Inspector({ block, theme, data, components, onVariant, onProp, onClose, onData }: {
  block: Block;
  theme: PageTheme;
  data: PortfolioData;
  components: CustomComponent[];
  onVariant: (id: string) => void;
  /** Bỏ trống giá trị là xoá hẳn khỏi khối */
  onProp: (key: string, value?: PropValue) => void;
  onClose: () => void;
  onData: () => void;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const reduced = useReduced();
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
                    <Thumb type={type.id} variant={item.id} theme={theme} props={{ ...block.props, own: undefined }} data={type.source && !isBare(block, data) ? blockData(block, data) : undefined} components={Object.fromEntries(components.map((one) => [one.id, one]))} />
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
          {on && reduced && <p className="ed-note">{t("Máy của bạn đang bật giảm chuyển động nên ở đây mọi thứ đứng yên. Người xem không bật vẫn thấy chuyển động.")}</p>}
          {on && !born && !reduced && <button type="button" className="ed-btn" onClick={() => replayMotion(block.id)}><Play size={16} />{t("Xem lại")}</button>}
        </div>
        {fieldsOf(type).map((field) => <FieldInput key={`${block.id}-${field.key}`} field={field} props={block.props} components={components} onChange={(value) => onProp(field.key, value)} />)}
        {type.source && <Entries key={block.id} block={block} source={type.source} data={data} components={components} onProp={onProp} onData={onData} />}
      </div>
    </aside>
  );
}
