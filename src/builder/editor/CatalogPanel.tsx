"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Search, Sparkles } from "@/components/site/icons";
import { BLOCK_TYPES, SHELVES, blockType, type BlockType, type Variant } from "../catalog";
import { PROFESSIONS, firstProps, suggestedFor } from "../professions";
import { partNames, sectionsFor, type Section } from "../sections";
import { demoProps, templateWords } from "../templates";
import { TRAITS, hasTrait } from "../traits";
import type { PageTheme } from "../types";
import { SectionThumb, Thumb } from "./Thumb";
import { useLocale, useT } from "@/i18n";

export interface Picked { type: string; variant: string }

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

/** Loại khối có từ chừng này mẫu trở lên mới cần lọc */
const MANY = 8;
const ONCE = ["menu", "hero", "footer"];

/** Chọn loại khối trước, rồi mới chọn mẫu của loại đó, để mỗi lúc chỉ phải nhìn một ít */
export function CatalogPanel({ used, theme, onAdd, onAddSection, onGrab, onProfession }: {
  theme: PageTheme;
  /** Các mẫu đang có trên trang, dạng "loại/mẫu" */
  used: string;
  onAdd: (picked: Picked) => void;
  onAddSection: (section: Section) => void;
  onGrab: (event: React.PointerEvent, picked: Picked, label: string) => void;
  onProfession: (id: string) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const profession = PROFESSIONS.find((item) => item.id === theme.profession);
  const [group, setGroup] = useState<string>(profession ? "goi-y" : SHELVES[0].id);
  const [open, setOpen] = useState("");
  const [query, setQuery] = useState("");
  const [movingOnly, setMovingOnly] = useState(false);
  const [trait, setTrait] = useState("");
  const body = useRef<HTMLDivElement>(null);
  const listAt = useRef(0);
  const heroProps = useMemo(() => firstProps("hero", theme.profession), [theme.profession]);
  const words = plain(query.trim());
  const kind = words ? undefined : blockType(open);

  // Vào một loại thì xem từ đầu, quay ra thì về đúng chỗ đang xem dở
  useLayoutEffect(() => { body.current?.scrollTo(0, kind ? 0 : listAt.current); }, [kind]);
  const enter = (id: string) => {
    listAt.current = words ? 0 : body.current?.scrollTop ?? 0;
    setQuery("");
    setMovingOnly(false);
    setTrait("");
    setOpen(id);
  };
  const show = (id: string) => {
    listAt.current = 0;
    setGroup(id);
    setOpen("");
    setQuery("");
  };

  const thumb = (type: BlockType, variant: Variant) => <Thumb type={type.id} variant={variant.id} theme={theme} props={type.id === "hero" ? heroProps : demoProps(type.id)} />;
  const kinds = (types: BlockType[]) => (
    <ul className="ed-cards">
      {types.map((type) => (
        <li key={type.id}>
          <button type="button" className="ed-card ed-kind" onClick={() => enter(type.id)}
            onPointerDown={(event) => onGrab(event, { type: type.id, variant: type.variants[0].id }, t(type.name))}>
            {thumb(type, type.variants[0])}
            <span>{t(type.name)}<small aria-label={t("{} kiểu", type.variants.length)}>{type.variants.length}</small></span>
          </button>
        </li>
      ))}
    </ul>
  );
  const cards = (items: { type: BlockType; variant: Variant }[], named = false) => (
    <ul className="ed-cards">
      {items.map(({ type, variant }) => (
        <li key={`${type.id}-${variant.id}`}>
          <button type="button" className="ed-card" onClick={() => onAdd({ type: type.id, variant: variant.id })}
            onPointerDown={(event) => onGrab(event, { type: type.id, variant: variant.id }, `${t(type.name)}: ${t(variant.name)}`)}>
            {thumb(type, variant)}
            {variant.animated && <em>{t("động")}</em>}
            <span>{named ? <span>{t(type.name)}<small>{t(variant.name)}</small></span> : t(variant.name)}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  const suggested = useMemo(() => {
    if (!profession) return { picks: [], types: [] };
    const seen = new Set(used.split(" "));
    const usedTypes = new Set([...seen].map((key) => key.split("/")[0]));
    const all = suggestedFor(profession);
    const picks = all.filter(({ type, variant }) => {
      // Một trang chỉ cần một menu, một ảnh bìa và một chân trang
      if (ONCE.includes(type) && usedTypes.has(type)) return false;
      const key = `${type}/${variant}`;
      return !seen.has(key) && !!seen.add(key);
    }).slice(0, 6).flatMap((pick) => {
      const type = blockType(pick.type);
      const variant = type?.variants.find((item) => item.id === pick.variant);
      return type && variant ? [{ type, variant }] : [];
    });
    return { picks, types: [...new Set(all.map((pick) => pick.type))].filter((id) => !["menu", "divider", "footer"].includes(id)).map((id) => blockType(id)!) };
  }, [profession, used]);

  const has = (text: string) => plain(`${text} ${t(text)}`).includes(words);
  const foundTypes = words ? BLOCK_TYPES.filter((type) => has(type.name)) : [];
  const foundVariants = words ? BLOCK_TYPES.flatMap((type) => type.variants.filter((variant) => has(variant.name)).map((variant) => ({ type, variant }))) : [];
  const nothing = <p className="ed-hint">{t("Không có khối nào khớp. Thử từ khác hoặc bỏ bớt điều kiện lọc.")}</p>;

  if (kind) {
    const items = kind.variants.filter((variant) => (!movingOnly || variant.animated) && (!trait || hasTrait(kind, variant, trait)));
    const traits = TRAITS.filter((item) => kind.variants.some((variant) => hasTrait(kind, variant, item.id)));
    return (
      <div className="ed-panel-body" ref={body}>
        <div className="ed-kind-head">
          <button type="button" className="ed-btn" onClick={() => setOpen("")}><ArrowLeft size={16} />{t("Loại khối khác")}</button>
          <h3>{t(kind.name)}</h3>
          <p className="ed-hint">{t("Bấm vào một kiểu để thêm vào trang.")}</p>
        </div>
        {kind.variants.length >= MANY && (
          <div className="ed-filters">
            {traits.length > 1 && (
              <select className="ed-input" aria-label={t("Kiểu trình bày")} value={trait} onChange={(event) => setTrait(event.target.value)}>
                <option value="">{t("Mọi kiểu trình bày")}</option>
                {traits.map((item) => <option key={item.id} value={item.id}>{t(item.name)}</option>)}
              </select>
            )}
            {kind.variants.some((variant) => variant.animated) && <label className="ed-switch"><input type="checkbox" role="switch" checked={movingOnly} onChange={(event) => setMovingOnly(event.target.checked)} /><span>{t("Chỉ mẫu có chuyển động")}</span></label>}
          </div>
        )}
        {items.length ? cards(items.map((variant) => ({ type: kind, variant }))) : nothing}
      </div>
    );
  }

  return (
    <div className="ed-panel-body" ref={body}>
      <label className="ed-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Tìm khối, ví dụ: dự án")} aria-label={t("Tìm khối")} /></label>
      <div className="ed-groups" role="group" aria-label={t("Nhóm khối")}>
        <button type="button" aria-pressed={group === "goi-y" && !words} onClick={() => show("goi-y")}><Sparkles size={14} />{t("Gợi ý")}</button>
        <button type="button" aria-pressed={group === "cum" && !words} onClick={() => show("cum")}>{t("Cụm từ mẫu đẹp")}</button>
        {SHELVES.map((item) => <button key={item.id} type="button" aria-pressed={group === item.id && !words} onClick={() => show(item.id)}>{t(item.name)}</button>)}
      </div>
      {words ? (
        <>
          {foundTypes.length > 0 && <section><h3 className="ed-h3">{t("Loại khối")}</h3>{kinds(foundTypes)}</section>}
          {foundVariants.length > 0 && <section><h3 className="ed-h3">{t("Từng kiểu")}</h3>{cards(foundVariants, true)}</section>}
          {!foundTypes.length && !foundVariants.length && nothing}
        </>
      ) : group === "goi-y" ? (
        <>
          <label className="ed-field"><span className="ed-label">{t("Nghề của bạn")}</span>
            <select className="ed-input" value={profession?.id ?? ""} onChange={(event) => onProfession(event.target.value)}>
              <option value="" disabled>{t("Chọn nghề để xem gợi ý")}</option>
              {PROFESSIONS.map((item) => <option key={item.id} value={item.id}>{t(item.name)}</option>)}
            </select>
          </label>
          {suggested.picks.length > 0 && <section><h3 className="ed-h3">{t("Bấm để thêm ngay")}</h3>{cards(suggested.picks, true)}</section>}
          {suggested.types.length > 0 && <section><h3 className="ed-h3">{t("Loại khối nghề này hay dùng")}</h3>{kinds(suggested.types)}</section>}
        </>
      ) : group === "cum" ? (
        <section>
          <p className="ed-hint">{t("Bấm một lần là thêm cả cụm. Màu và chữ theo trang của bạn, nội dung bạn tự điền.")}</p>
          <ul className="ed-cards ed-sections">
            {sectionsFor(theme.profession).map((section) => (
              <li key={section.id}>
                <button type="button" className="ed-card" onClick={() => onAddSection(section)}>
                  <SectionThumb section={section} theme={theme} />
                  <span><span>{partNames(section).map((name) => t(name)).join(", ")}<small>{t("Từ mẫu {}", templateWords(section.template, locale, t).name)}</small></span></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : kinds(BLOCK_TYPES.filter((type) => SHELVES.find((shelf) => shelf.id === group)?.groups.includes(type.group)))}
    </div>
  );
}
