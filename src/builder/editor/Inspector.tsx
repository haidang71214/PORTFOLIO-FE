"use client";

import { useState } from "react";
import { ChevronDown, X } from "@/components/site/icons";
import Link from "next/link";
import { blockType, fieldsOf } from "../catalog";
import type { Block, CustomComponent, PageTheme, PortfolioData, PropValue } from "../types";
import { FieldInput } from "./Fields";
import { Thumb } from "./Thumb";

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
  const [open, setOpen] = useState(false);
  const type = blockType(block.type);
  if (!type) return null;
  const variant = type.variants.find((item) => item.id === block.variant) ?? type.variants[0];
  return (
    <aside className="ed-inspector" aria-label={`Sửa khối ${type.name}`}>
      <header><h2>{type.name}</h2><button type="button" className="ed-icon" aria-label="Đóng bảng sửa" onClick={onClose}><X size={18} /></button></header>
      <div className="ed-panel-body">
        <div className="ed-field">
          <button type="button" className="ed-variant" aria-expanded={open} onClick={() => setOpen(!open)}><span><small>Kiểu</small>{variant.name}</span><ChevronDown size={18} /></button>
          {open && (
            <ul className="ed-cards">
              {type.variants.map((item) => (
                <li key={item.id}>
                  <button type="button" className="ed-card" aria-pressed={item.id === variant.id} onClick={() => onVariant(item.id)}>
                    <Thumb type={type.id} variant={item.id} theme={theme} props={block.props} data={type.source && data[type.source].length ? data : undefined} components={Object.fromEntries(components.map((one) => [one.id, one]))} />
                    <span>{item.name}{item.animated && <em>động</em>}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {type.source && (
          <p className="ed-note">Khối này lấy dữ liệu từ hồ sơ của bạn ({data[type.source].length} mục). <Link href={type.source === "projects" ? "/manager/projects" : `/manager/portfolio?muc=${type.source}`} target="_blank" onClick={onData}>Sửa dữ liệu</Link></p>
        )}
        {fieldsOf(type).map((field) => <FieldInput key={`${block.id}-${field.key}`} field={field} props={block.props} components={components} onChange={(value) => onProp(field.key, value)} />)}
      </div>
    </aside>
  );
}
