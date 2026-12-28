"use client";

import { useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Images, Loader2, Plus, Trash2 } from "@/components/site/icons";
import { toast } from "sonner";
import { useUploadPageImageMutation } from "@/store/queries/builder";
import { ART_LIBRARY } from "../art";
import type { Field } from "../catalog";
import type { BlockProps, CustomComponent, Item, PropValue } from "../types";
import { isImageSrc, isPicture, list, safeHref, sceneIdOf, str, strings } from "../utils";
import { SceneStill } from "./SceneStill";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

const ACCEPT = "image/png,image/jpeg,image/webp,image/svg+xml";
const MAX_BYTES = 5 * 1024 * 1024;

export function useImageUpload() {
  const t = useT();
  const [upload, { isLoading }] = useUploadPageImageMutation();
  const send = async (files: Iterable<File>): Promise<string[]> => {
    const urls: string[] = [];
    for (const file of files) {
      if (file.size > MAX_BYTES) {
        toast.error(t("{} nặng hơn 5 MB. Bạn giảm dung lượng rồi tải lại nhé.", file.name));
        continue;
      }
      try {
        urls.push((await upload(file).unwrap()).url);
      } catch (error) {
        toast.error(errorMessage(error, t("Chưa tải được {}", file.name)));
      }
    }
    return urls;
  };
  return { send, isLoading };
}

function UploadButton({ multiple, onDone, children }: { multiple?: boolean; onDone: (urls: string[]) => void; children: React.ReactNode }) {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const { send, isLoading } = useImageUpload();
  return (
    <>
      <button type="button" className="ed-btn" disabled={isLoading} onClick={() => input.current?.click()}>
        {isLoading ? <Loader2 size={16} className="ed-spin" /> : <ImagePlus size={16} />}{isLoading ? t("Đang tải") : children}
      </button>
      <input ref={input} type="file" hidden accept={ACCEPT} multiple={multiple} onChange={async (event) => {
        const files = [...(event.target.files ?? [])];
        event.target.value = "";
        const urls = await send(files);
        if (urls.length) onDone(urls);
      }} />
    </>
  );
}

function ArtPicker({ scenes, onPick }: { scenes: CustomComponent[]; onPick: (src: string) => void }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="ed-btn" aria-expanded={open} onClick={() => setOpen(!open)}><Images size={16} />{t("Tranh có sẵn")}</button>
      {open && (
        <div className="ed-art">
          {scenes.map((scene) => (
            <button key={scene.id} type="button" title={scene.name} aria-label={t("Dùng cảnh {}", scene.name)} onClick={() => { onPick(`scene:${scene.id}`); setOpen(false); }}><SceneStill design={scene.design!} /></button>
          ))}
          {ART_LIBRARY.map((art) => (
            <button key={art.src} type="button" title={t(art.name)} aria-label={t("Dùng tranh {}", t(art.name))} onClick={() => { onPick(art.src); setOpen(false); }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={art.src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </>
  );
}

function ImageInput({ id, value, components, onChange }: { id: string; value: string; components: CustomComponent[]; onChange: (value: string) => void }) {
  const t = useT();
  const scenes = components.filter((item) => item.design?.scene);
  const scene = scenes.find((item) => item.id === sceneIdOf(value));
  return (
    <div className="ed-image">
      {scene && <div className="ed-image-now"><SceneStill design={scene.design!} /><button type="button" className="ed-icon" aria-label={t("Bỏ ảnh")} onClick={() => onChange("")}><Trash2 size={16} /></button></div>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {isImageSrc(value) && <div className="ed-image-now"><img src={value} alt={t("Ảnh đang dùng")} /><button type="button" className="ed-icon" aria-label={t("Bỏ ảnh")} onClick={() => onChange("")}><Trash2 size={16} /></button></div>}
      <div className="ed-row"><UploadButton onDone={([url]) => onChange(url)}>{t("Tải ảnh lên")}</UploadButton><ArtPicker scenes={scenes} onPick={onChange} /></div>
      <input id={id} className="ed-input" value={sceneIdOf(value) ? "" : value} placeholder={t("Hoặc dán link ảnh")} onChange={(event) => onChange(event.target.value)} />
      {value && !isPicture(value) && <p className="ed-warn">{t("Link ảnh cần bắt đầu bằng https://")}</p>}
    </div>
  );
}

function ImagesInput({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const t = useT();
  return (
    <div className="ed-image">
      {value.length > 0 && (
        <ul className="ed-images">
          {value.map((src, index) => (
            <li key={`${src}-${index}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={t("Ảnh {}", index + 1)} />
              <span>
                <button type="button" className="ed-icon" aria-label={t("Đưa ảnh {} lên trước", index + 1)} disabled={index === 0} onClick={() => onChange(swap(value, index, index - 1))}><ArrowUp size={14} /></button>
                <button type="button" className="ed-icon" aria-label={t("Bỏ ảnh {}", index + 1)} onClick={() => onChange(value.filter((_, at) => at !== index))}><Trash2 size={14} /></button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="ed-row"><UploadButton multiple onDone={(urls) => onChange([...value, ...urls])}>{t("Thêm ảnh")}</UploadButton><ArtPicker scenes={[]} onPick={(src) => onChange([...value, src])} /></div>
    </div>
  );
}

const swap = <T,>(values: T[], from: number, to: number): T[] => {
  const next = [...values];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
};

function ListInput({ field, value, onChange, components }: { field: Field; value: Item[]; onChange: (value: Item[]) => void; components: CustomComponent[] }) {
  const t = useT();
  const [open, setOpen] = useState(0);
  const inner = field.fields ?? [];
  const nameOf = (item: Item, index: number) => inner.map(({ key, kind }) => kind === "image" ? "" : item[key]).find(Boolean)?.split("\n")[0].slice(0, 40) || t("Mục {}", index + 1);
  return (
    <div className="ed-list">
      {value.map((item, index) => (
        <div key={index} className="ed-list-item">
          <div className="ed-list-head">
            <button type="button" aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)}>{nameOf(item, index)}</button>
            <button type="button" className="ed-icon" aria-label={t("Lên")} disabled={index === 0} onClick={() => { onChange(swap(value, index, index - 1)); setOpen(index - 1); }}><ArrowUp size={14} /></button>
            <button type="button" className="ed-icon" aria-label={t("Xuống")} disabled={index === value.length - 1} onClick={() => { onChange(swap(value, index, index + 1)); setOpen(index + 1); }}><ArrowDown size={14} /></button>
            <button type="button" className="ed-icon" aria-label={t("Xoá")} onClick={() => onChange(value.filter((_, at) => at !== index))}><Trash2 size={14} /></button>
          </div>
          {open === index && inner.map((child) => (
            <FieldInput key={child.key} field={child} props={item} components={components}
              onChange={(next) => onChange(value.map((old, at) => at === index ? { ...old, [child.key]: String(next ?? "") } : old))} />
          ))}
        </div>
      ))}
      <button type="button" className="ed-btn" onClick={() => { onChange([...value, Object.fromEntries(inner.map(({ key }) => [key, ""]))]); setOpen(value.length); }}><Plus size={16} />{t("Thêm mục")}</button>
    </div>
  );
}

export function FieldInput({ field, props, onChange, components }: {
  field: Field;
  props: BlockProps;
  onChange: (value: PropValue) => void;
  components: CustomComponent[];
}) {
  const t = useT();
  const id = useId();
  const value = str(props, field.key);
  const control = () => {
    if (field.kind === "textarea" || field.kind === "code") return <textarea id={id} className={`ed-input ${field.kind === "code" ? "ed-code" : ""}`} rows={field.kind === "code" ? 8 : 4} value={value} spellCheck={field.kind !== "code"} onChange={(event) => onChange(event.target.value)} />;
    if (field.kind === "image") return <ImageInput id={id} value={value} components={components} onChange={onChange} />;
    if (field.kind === "date") return <input id={id} type="date" className="ed-input" value={value} onChange={(event) => onChange(event.target.value)} />;
    if (field.kind === "percent") return <span className="ed-percent"><input id={id} type="range" min={0} max={100} step={5} value={value || "100"} onChange={(event) => onChange(event.target.value)} /><output>{value || "100"}</output></span>;
    if (field.kind === "images") return <ImagesInput value={strings(props, field.key)} onChange={onChange} />;
    if (field.kind === "list") return <ListInput field={field} value={list(props, field.key)} onChange={onChange} components={components} />;
    if (field.kind === "strings") return <textarea id={id} className="ed-input" rows={4} placeholder={t("Mỗi dòng một mục")} value={strings(props, field.key).join("\n")} onChange={(event) => onChange(event.target.value.split("\n"))} />;
    if (field.kind === "select") return <select id={id} className="ed-input" value={value} onChange={(event) => onChange(event.target.value)}>{field.options?.map((option) => <option key={option.value} value={option.value}>{t(option.label)}</option>)}</select>;
    if (field.kind === "component") return (
      <select id={id} className="ed-input" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{t("Chọn component")}</option>
        {components.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    );
    return <input id={id} className="ed-input" value={value} inputMode={field.kind === "url" ? "url" : undefined} onChange={(event) => onChange(event.target.value)} />;
  };
  const group = field.kind === "images" || field.kind === "list";
  return (
    <div className="ed-field" role={group ? "group" : undefined} aria-label={group ? t(field.label) : undefined}>
      {group ? <span className="ed-label">{t(field.label)}</span> : <label className="ed-label" htmlFor={id}>{t(field.label)}</label>}
      {control()}
      {field.kind === "url" && value && !safeHref(value) && <p className="ed-warn">{t("Link này chưa mở được. Thử dạng https://ten-trang.com hoặc #contact.")}</p>}
      {field.hint && <p className="ed-hint">{t(field.hint)}</p>}
    </div>
  );
}
