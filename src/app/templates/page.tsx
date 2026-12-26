"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PROFESSIONS } from "@/builder/professions";
import { ART_STYLES, styleId } from "@/builder/styles";
import { allTemplates, templateWords } from "@/builder/templates";
import { TemplateCard } from "@/components/site/Preview";
import { useGetAllTemplatesQuery } from "@/store/queries/templates";
import { useLocale, useT } from "@/i18n";

/** Bỏ dấu để gõ "lap trinh" vẫn ra "Lập trình" */
const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

const PER_PAGE = 24;

export default function TemplatesPage() {
  const t = useT();
  const lang = useLocale();
  const { data } = useGetAllTemplatesQuery();
  const [job, setJob] = useState("");
  const [look, setLook] = useState("");
  const [words, setWords] = useState("");
  const all = useMemo(() => allTemplates(data), [data]);
  const shown = all.filter((item) =>
    (!job || item.profession === job) && (!look || styleId(item.doc.theme.style) === look) && plain(`${item.name} ${item.hint} ${Object.values(templateWords(item, lang, t)).join(" ")}`).includes(plain(words.trim())));
  // Đổi điều kiện lọc thì xem lại từ đầu
  const filter = [job, look, words].join("|");
  const [more, setMore] = useState({ filter, count: PER_PAGE });
  const count = more.filter === filter ? more.count : PER_PAGE;
  const clear = () => { setJob(""); setLook(""); setWords(""); };

  return (
    <div className="st">
      <div className="st-wrap st-page">
        <header><h1>{t("Kho mẫu")}</h1><p className="st-lead">{t("Mở mẫu ra xem như trang thật, thử với hồ sơ của bạn rồi mới dùng.")}</p></header>
        <div className="st-filter">
          <div className="st-filter-top">
            <label className="st-field"><span>{t("Tìm mẫu")}</span>
              <span className="st-search"><Search size={18} aria-hidden="true" /><input className="st-input" type="search" value={words} onChange={(event) => setWords(event.target.value)} placeholder={t("Tên nghề, kiểu trang")} /></span></label>
            <label className="st-field"><span>{t("Phong cách")}</span>
              <select className="st-input" value={look} onChange={(event) => setLook(event.target.value)}><option value="">{t("Tất cả")}</option>{ART_STYLES.map((style) => <option key={style.id} value={style.id}>{t(style.name)}</option>)}</select></label>
          </div>
          <div className="st-chips" role="group" aria-label={t("Nghề")}>
            <button type="button" aria-pressed={!job} onClick={() => setJob("")}>{t("Mọi nghề")}</button>
            {PROFESSIONS.map((item) => <button key={item.id} type="button" aria-pressed={job === item.id} onClick={() => setJob(item.id)}>{t(item.name)}</button>)}
          </div>
        </div>
        <p className="st-muted" role="status">{t("{} mẫu", shown.length)}</p>
        {shown.length
          ? <>
            <ul className="st-tpls">{shown.slice(0, count).map((item) => <li key={item.id}><TemplateCard item={item} /></li>)}</ul>
            {shown.length > count && <button type="button" className="st-btn st-more" onClick={() => setMore({ filter, count: count + PER_PAGE })}>{t("Xem thêm {} mẫu", Math.min(PER_PAGE, shown.length - count))}</button>}
          </>
          : <div className="st-empty is-search"><h2>{t("Chưa có mẫu nào khớp")}</h2><p className="st-lead">{t("Thử bỏ bớt điều kiện, hoặc mở một mẫu gần giống rồi đổi phong cách trong trình ghép.")}</p><button type="button" className="st-btn" onClick={clear}>{t("Xem tất cả mẫu")}</button></div>}
      </div>
    </div>
  );
}
