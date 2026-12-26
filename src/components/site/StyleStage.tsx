"use client";

import { useMemo, useState } from "react";
import { newBlock } from "@/builder/professions";
import { PageView } from "@/builder/PageView";
import { SAMPLE_DATA } from "@/builder/sample";
import { ART_STYLES } from "@/builder/styles";
import { FONTS } from "@/builder/theme";
import type { PageDoc, PortfolioData } from "@/builder/types";
import { Scaled } from "./Preview";
import { translateAll, useLocale, useT } from "@/i18n";

/** Cùng một người, cùng một nội dung. Chỉ đổi phong cách và tranh */
const LOOKS: Record<string, { hero: string; image?: string; title: string }> = {
  "rung-dem": { hero: "cover", image: "rung-dem", title: "Hoạ sĩ game" },
  "phong-tranh": { hero: "split", image: "nguoi-gac-rung", title: "Thiết kế nhân vật" },
  "hoat-hinh": { hero: "cover", image: "xuong-doc", title: "Đạo diễn hoạt hình" },
  pixel: { hero: "cover", image: "pixel-giao-hang", title: "Lập trình game" },
  "phac-thao": { hero: "split", image: "so-phac-thao", title: "Minh hoạ sách" },
  "son-mai": { hero: "cover", image: "son-mai", title: "Hoạ sĩ" },
  "tap-chi": { hero: "split", image: "nha-bao-cho-noi", title: "Phóng viên" },
  "ap-phich": { hero: "shapes", title: "Thiết kế đồ hoạ" },
  "ban-ve": { hero: "cover", image: "nha-may-code", title: "Kỹ sư phần mềm" },
  "tinh-lang": { hero: "split", image: "san-benh-vien", title: "Điều dưỡng" },
};
const ORDER = ["rung-dem", "ap-phich", "son-mai", "pixel", "tap-chi", "hoat-hinh", "ban-ve", "phac-thao", "phong-tranh", "tinh-lang"];
const STYLES = ORDER.map((id) => ART_STYLES.find((item) => item.id === id)!);

export function StyleStage({ label }: { label: string }) {
  const t = useT();
  const lang = useLocale();
  const [now, setNow] = useState(ORDER[0]);
  const look = LOOKS[now];
  const doc = useMemo<PageDoc>(() => ({
    version: 1,
    theme: { ...STYLES.find((item) => item.id === now)!.theme, lang },
    blocks: translateAll([newBlock("menu", "bar"), newBlock("hero", look.hero, { image: look.image ? `/art/${look.image}.webp` : "" }), newBlock("projects", "grid", { title: t("Dự án") }), newBlock("contact", "lines")], t),
  }), [now, look, lang, t]);
  const data = useMemo<PortfolioData>(() => translateAll({ ...SAMPLE_DATA, owner: { ...SAMPLE_DATA.owner, title: look.title, bio: t("Đây là trang ví dụ. Nội dung giữ nguyên, chỉ phong cách thay đổi.") } }, t), [look, t]);
  return (
    <div className="st-stage">
      <div className="st-stage-page" inert><Scaled width={1100}><PageView key={now} doc={doc} data={data} /></Scaled></div>
      <div className="st-stage-pick" role="group" aria-label={label}>
        {STYLES.map((style) => {
          const font = FONTS.find((item) => item.id === style.theme.font)!;
          return <button key={style.id} type="button" aria-pressed={now === style.id} onClick={() => setNow(style.id)} style={{ background: style.theme.bg, color: style.theme.text, fontFamily: font.id === "bevietnam" ? "inherit" : `"ten-${font.id}", var(--font-sans)`, fontWeight: font.id === "bevietnam" ? font.weight : 400, fontSynthesis: "none" }}>{t(style.name)}</button>;
        })}
      </div>
    </div>
  );
}
