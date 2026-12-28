"use client";

import Link from "next/link";
import { BUILT_IN, demoProps } from "@/builder/templates";
import { ART_STYLES } from "@/builder/styles";
import { Thumb, WhenNear } from "@/builder/editor/Thumb";
import { PageView } from "@/builder/PageView";
import { LivingPicture } from "@/components/site/LivingPicture";
import { SketchPicture } from "@/components/site/SketchPicture";
import { FrameTower } from "@/components/site/FrameTower";
import { Scaled, TemplateCard, useLocalTemplate } from "@/components/site/Preview";
import { StyleStage } from "@/components/site/StyleStage";
import { useFestival } from "@/festival";
import { FestivalHero } from "@/festival/FestivalHero";
import { useT } from "@/i18n";
import "./home.css";

/** [khối, kiểu, phong cách], mỗi ô là khối thật vẽ bằng phong cách khác nhau */
const WALL: [string, string, string][][] = [
  [["character", "sheet", "rung-dem"], ["skills", "bars", "ap-phich"], ["storyboard", "panels", "phac-thao"], ["stats", "cards", "hoat-hinh"], ["quote", "card", "tap-chi"], ["techstack", "layers", "ban-ve"]],
  [["games", "shelf", "pixel"], ["moodboard", "swatches", "phong-tranh"], ["experience", "timeline", "son-mai"], ["process", "film", "hoat-hinh"], ["faq", "columns", "tinh-lang"], ["code", "tabs", "ban-ve"]],
];
const themeOf = (id: string) => ART_STYLES.find((item) => item.id === id)!.theme;
const JOBS = ["phi-hanh-doan", "ga-mua-he", "xuong-gom", "lop-tren-cay", "san-khau", "so-thuc-vat"].map((id) => BUILT_IN.find((item) => item.id === id)!);
const PHONE = BUILT_IN.find((item) => item.id === "vuon-thuoc")!;

export default function Home() {
  const t = useT();
  const { time: festival } = useFestival();
  const phone = useLocalTemplate(PHONE);
  // Vào dịp lễ thì lời chào phía trên đã là tiêu đề chính của trang
  const Title = festival ? "h2" : "h1";
  return (
    <div className="st">
      {festival && <FestivalHero key={festival.id} time={festival} />}
      <section className="st-wrap hm-hero">
        <div>
          <Title>{t("Ghép portfolio từ những khối nhỏ")}</Title>
          <p className="st-lead">{t("Chọn nghề, kéo khối vào trang, đổi phong cách rồi gửi link cho nhà tuyển dụng.")}</p>
          <div className="st-row"><Link href="/manager/builder" className="st-btn st-main">{t("Ghép portfolio")}</Link><Link href="/templates" className="st-btn">{t("Xem mẫu")}</Link></div>
        </div>
        <StyleStage label={t("Đổi phong cách của trang bên cạnh")} />
      </section>

      <FrameTower><h2>{t("Dựng dần từng khung")}</h2><p className="st-lead">{t("Thêm khung, đổi chỗ, sửa lại lúc nào cũng được. Trang cứ cao dần theo bạn.")}</p></FrameTower>

      <section className="hm-blocks">
        <div className="st-wrap hm-head"><h2>{t("Mỗi khối một kiểu trình bày")}</h2><p className="st-lead">{t("Có 400 mẫu, từ dự án, kỹ năng tới bảng nhân vật và showreel. Nhiều mẫu biết chuyển động.")}</p></div>
        {WALL.map((row, index) => (
          <div key={index} className="hm-band" aria-hidden="true"><ul>
            {[...row, ...row].map(([type, variant, style], at) => <li key={at}><Thumb type={type} variant={variant} theme={themeOf(style)} props={demoProps(type)} /></li>)}
          </ul></div>
        ))}
      </section>

      <section className="st-wrap hm-jobs">
        <div className="st-between"><div><h2>{t("Bắt đầu từ mẫu của nghề bạn")}</h2><p className="st-lead">{t("Mở ra là có sẵn bố cục, bạn chỉ thay nội dung.")}</p></div><Link href="/templates" className="st-btn">{t("Xem tất cả mẫu")}</Link></div>
        <ul className="st-tpls">{JOBS.map((item) => <li key={item.id}><TemplateCard item={item} /></li>)}</ul>
      </section>

      <section className="hm-draw">
        <div className="st-wrap"><div><h2>{t("Không có khối vừa ý thì tự vẽ")}</h2><p className="st-lead">{t("Vẽ ngay trong trình ghép, hoặc tải file SVG, PNG, JPG, WebP lên rồi chọn cách nó chuyển động.")}</p></div><SketchPicture /></div>
      </section>

      <section className="st-wrap hm-link">
        <div className="hm-phone" inert aria-hidden="true"><WhenNear className="hm-phone-in"><Scaled width={390}><PageView doc={{ ...phone.demo, blocks: phone.demo.blocks.slice(0, 4) }} data={phone.data} mode="thumb" /></Scaled></WhenNear></div>
        <div><h2>{t("Nhà tuyển dụng chỉ cần mở link")}</h2><p className="st-lead">{t("Không tải file, không đăng nhập. Bạn sửa bản nháp thoải mái, bấm Xuất bản thì người xem mới thấy bản mới.")}</p></div>
      </section>

      <footer className="hm-end">
        <LivingPicture src="/art/dem-long-den.webp" />
        <div className="st-wrap">
          <h2>{t("Trang của bạn bắt đầu bằng một khối")}</h2>
          <Link href="/manager/builder" className="st-btn st-main">{t("Ghép portfolio")}</Link>
          <nav aria-label="DenDen"><strong>DenDen</strong><Link href="/templates">{t("Kho mẫu")}</Link><Link href="/manager/builder">{t("Ghép portfolio")}</Link><Link href="/profile">{t("Tài khoản")}</Link></nav>
        </div>
      </footer>
    </div>
  );
}
