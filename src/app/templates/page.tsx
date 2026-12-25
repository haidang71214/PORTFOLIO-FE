"use client";

import { useMemo, useState } from "react";
import { Search } from "@/components/site/icons";
import { PROFESSIONS } from "@/builder/professions";
import { ART_STYLES, styleId } from "@/builder/styles";
import { allTemplates } from "@/builder/templates";
import { TemplateCard } from "@/components/site/Preview";
import { useGetAllTemplatesQuery } from "@/store/queries/templates";

/** Bỏ dấu để gõ "lap trinh" vẫn ra "Lập trình" */
const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

export default function TemplatesPage() {
  const { data } = useGetAllTemplatesQuery();
  const [job, setJob] = useState("");
  const [look, setLook] = useState("");
  const [words, setWords] = useState("");
  const all = useMemo(() => allTemplates(data), [data]);
  const shown = all.filter((item) =>
    (!job || item.profession === job) && (!look || styleId(item.doc.theme.style) === look) && plain(`${item.name} ${item.hint}`).includes(plain(words.trim())));
  const clear = () => { setJob(""); setLook(""); setWords(""); };

  return (
    <div className="st">
      <div className="st-wrap st-page">
        <header><h1>Kho mẫu</h1><p className="st-lead">Mở mẫu ra xem như trang thật, thử với hồ sơ của bạn rồi mới dùng.</p></header>
        <div className="st-filter">
          <div className="st-filter-top">
            <label className="st-field"><span>Tìm mẫu</span>
              <span className="st-search"><Search size={18} aria-hidden="true" /><input className="st-input" type="search" value={words} onChange={(event) => setWords(event.target.value)} placeholder="Tên nghề, kiểu trang" /></span></label>
            <label className="st-field"><span>Phong cách</span>
              <select className="st-input" value={look} onChange={(event) => setLook(event.target.value)}><option value="">Tất cả</option>{ART_STYLES.map((style) => <option key={style.id} value={style.id}>{style.name}</option>)}</select></label>
          </div>
          <div className="st-chips" role="group" aria-label="Nghề">
            <button type="button" aria-pressed={!job} onClick={() => setJob("")}>Mọi nghề</button>
            {PROFESSIONS.map((item) => <button key={item.id} type="button" aria-pressed={job === item.id} onClick={() => setJob(item.id)}>{item.name}</button>)}
          </div>
        </div>
        <p className="st-muted" role="status">{shown.length} mẫu</p>
        {shown.length
          ? <ul className="st-tpls">{shown.map((item) => <li key={item.id}><TemplateCard item={item} /></li>)}</ul>
          : <div className="st-empty is-search"><h2>Chưa có mẫu nào khớp</h2><p className="st-lead">Thử bỏ bớt điều kiện, hoặc mở một mẫu gần giống rồi đổi phong cách trong trình ghép.</p><button type="button" className="st-btn" onClick={clear}>Xem tất cả mẫu</button></div>}
      </div>
    </div>
  );
}
