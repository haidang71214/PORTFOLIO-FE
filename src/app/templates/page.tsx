"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PROFESSIONS } from "@/builder/professions";
import { ART_STYLES, styleId } from "@/builder/styles";
import { allTemplates, templateWords } from "@/builder/templates";
import { TemplateCard } from "@/components/site/Preview";
import { useGetAllTemplatesQuery } from "@/store/queries/templates";
import { useLocale, useT } from "@/i18n";
import { JobIndex } from "./JobIndex";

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
  const counts = useMemo(() => all.reduce<Record<string, number>>((sum, { profession = "" }) => ({ ...sum, [profession]: (sum[profession] ?? 0) + 1 }), {}), [all]);
  const jobName = t(PROFESSIONS.find((item) => item.id === job)?.name ?? "Mọi nghề");
  // Đổi điều kiện lọc thì xem lại từ đầu
  const filter = [job, look, words].join("|");
  const [more, setMore] = useState({ filter, count: PER_PAGE });
  const count = more.filter === filter ? more.count : PER_PAGE;
  const clear = () => { setJob(""); setLook(""); setWords(""); };

  return (
    <div className="st">
      <div className="st-wrap st-page">
        <header className="st-kho">
          <div><h1>{t("Kho mẫu")}</h1><p className="st-lead">{t("Chọn nghề của bạn để xem mẫu.")}</p></div>
          <div className="st-kho-find">
            <label className="st-search"><Search size={18} aria-hidden="true" /><input className="st-input" type="search" aria-label={t("Tìm mẫu")} value={words} onChange={(event) => setWords(event.target.value)} placeholder={t("Tìm mẫu")} /></label>
            <label className="st-kho-look"><span>{t("Phong cách")}</span>
              <select value={look} onChange={(event) => setLook(event.target.value)}><option value="">{t("Tất cả")}</option>{ART_STYLES.map((style) => <option key={style.id} value={style.id}>{t(style.name)}</option>)}</select></label>
          </div>
        </header>
        <JobIndex job={job} counts={counts} onPick={setJob} />
        <div className="st-kho-count">
          <p role="status"><b>{jobName}</b> {t("{} mẫu", shown.length)}</p>
          {filter !== "||" && <button type="button" className="st-link" onClick={clear}>{t("Xem tất cả mẫu")}</button>}
        </div>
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
