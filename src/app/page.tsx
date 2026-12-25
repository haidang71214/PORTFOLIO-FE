"use client";

import Link from "next/link";
import { BUILT_IN, demoProps } from "@/builder/templates";
import { SAMPLE_DATA } from "@/builder/sample";
import { ART_STYLES } from "@/builder/styles";
import { Thumb } from "@/builder/editor/Thumb";
import { PageView } from "@/builder/PageView";
import { LivingPicture } from "@/components/site/LivingPicture";
import { HomeHero } from "@/components/site/HomeHero";
import { Scaled, TemplateCard } from "@/components/site/Preview";
import { StyleStage } from "@/components/site/StyleStage";
import { useI18n } from "@/context/I18nContext";
import "./home.css";

/** [khối, kiểu, phong cách], mỗi ô là khối thật vẽ bằng phong cách khác nhau */
const WALL: [string, string, string][][] = [
  [["character", "sheet", "rung-dem"], ["skills", "bars", "ap-phich"], ["storyboard", "panels", "phac-thao"], ["stats", "cards", "hoat-hinh"], ["quote", "card", "tap-chi"], ["techstack", "layers", "ban-ve"]],
  [["games", "shelf", "pixel"], ["moodboard", "swatches", "phong-tranh"], ["experience", "timeline", "son-mai"], ["process", "film", "hoat-hinh"], ["faq", "columns", "tinh-lang"], ["code", "tabs", "ban-ve"]],
];
const themeOf = (id: string) => ART_STYLES.find((item) => item.id === id)!.theme;
const JOBS = ["lam-game", "hoat-hinh", "bep", "sinh-vien", "bao-chi", "nhiep-anh"].map((id) => BUILT_IN.find((item) => item.id === id)!);
const PHONE = BUILT_IN.find((item) => item.id === "y-te")!;

export default function Home() {
  const { t } = useI18n();
  return (
    <div className="st">
      <HomeHero>
        <h1>{t("home.title")}</h1>
        <p className="st-lead">{t("home.lead")}</p>
        <div className="st-row"><Link href="/manager/builder" className="st-btn st-main">{t("home.start")}</Link><Link href="/templates" className="st-btn">{t("home.browse")}</Link></div>
      </HomeHero>

      <section className="st-wrap hm-styles">
        <div className="hm-head"><h2>{t("home.styles.title")}</h2><p className="st-lead">{t("home.styles.lead")}</p></div>
        <StyleStage label={t("home.styles")} />
      </section>

      <section className="hm-blocks">
        <div className="st-wrap hm-head"><h2>{t("home.blocks.title")}</h2><p className="st-lead">{t("home.blocks.lead")}</p></div>
        {WALL.map((row, index) => (
          <div key={index} className="hm-band" aria-hidden="true"><ul>
            {[...row, ...row].map(([type, variant, style], at) => <li key={at}><Thumb type={type} variant={variant} theme={themeOf(style)} props={demoProps(type)} /></li>)}
          </ul></div>
        ))}
      </section>

      <section className="st-wrap hm-jobs">
        <div className="st-between"><div><h2>{t("home.jobs.title")}</h2><p className="st-lead">{t("home.jobs.lead")}</p></div><Link href="/templates" className="st-btn">{t("home.jobs.all")}</Link></div>
        <ul className="st-tpls">{JOBS.map((item) => <li key={item.id}><TemplateCard item={item} /></li>)}</ul>
      </section>

      <section className="hm-draw">
        <LivingPicture src="/art/so-phac-thao.webp" />
        <div className="st-wrap"><div><h2>{t("home.draw.title")}</h2><p className="st-lead">{t("home.draw.lead")}</p></div></div>
      </section>

      <section className="st-wrap hm-link">
        <div className="hm-phone" inert aria-hidden="true"><Scaled width={390}><PageView doc={{ ...PHONE.demo, blocks: PHONE.demo.blocks.slice(0, 4) }} data={PHONE.data ?? SAMPLE_DATA} mode="thumb" /></Scaled></div>
        <div><h2>{t("home.link.title")}</h2><p className="st-lead">{t("home.link.lead")}</p></div>
      </section>

      <footer className="hm-end">
        <LivingPicture src="/art/dem-long-den.webp" />
        <div className="st-wrap">
          <h2>{t("home.end")}</h2>
          <Link href="/manager/builder" className="st-btn st-main">{t("home.start")}</Link>
          <nav aria-label="DenDen"><strong>DenDen</strong><Link href="/templates">{t("nav.templates")}</Link><Link href="/manager/builder">{t("nav.builder")}</Link><Link href="/profile">{t("nav.account")}</Link></nav>
        </div>
      </footer>
    </div>
  );
}
