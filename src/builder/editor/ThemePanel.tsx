"use client";

import { useState } from "react";
import { portfolioFonts } from "../fonts";
import { ART_STYLES, styleId } from "../styles";
import { DEFAULT_THEME, DENSITIES, FONTS, PALETTES, RADII, contrast, pageLang } from "../theme";
import type { PageTheme } from "../types";
import { comingFestival, FESTIVALS, type FestivalTime } from "@/festival/dates";
import { PortfolioFestival } from "@/festival/PortfolioFestival";
import { LOCALES, useT, type Locale } from "@/i18n";

const COLORS = [["bg", "Nền"], ["text", "Chữ"], ["accent", "Nhấn"]] as const;
const ANIMATE = [["auto", "Theo từng khối"], ["on", "Tất cả chuyển động"], ["off", "Tất cả đứng yên"]] as const;

export function ThemePanel({ theme, onChange, onLang }: { theme: PageTheme; onChange: (patch: PageTheme, tag?: string) => void; onLang: (lang: Locale) => void }) {
  const t = useT();
  const [show, setShow] = useState<FestivalTime>();
  const now = { ...DEFAULT_THEME, ...theme };
  const choice = (label: string, key: "radius" | "density", options: readonly { id: string; name: string }[]) => (
    <div className="ed-field" role="group" aria-label={label}>
      <span className="ed-label">{label}</span>
      <div className="ed-segment">{options.map((item) => <button key={item.id} type="button" aria-pressed={now[key] === item.id} onClick={() => onChange({ [key]: item.id })}>{t(item.name)}</button>)}</div>
    </div>
  );
  return (
    <div className={`ed-panel-body ${portfolioFonts}`}>
      <section>
        <h3 className="ed-h3">{t("Phong cách")}</h3>
        <p className="ed-hint">{t("Đổi chữ, màu, hình khối và chuyển động của cả trang. Nội dung giữ nguyên.")}</p>
        <ul className="ed-styles">
          {ART_STYLES.map((style) => {
            const font = FONTS.find((item) => item.id === style.theme.font)!;
            return (
              <li key={style.id}>
                <button type="button" aria-pressed={styleId(theme.style) === style.id} onClick={() => onChange(style.theme)} style={{ background: style.theme.bg, color: style.theme.text }}>
                  <strong style={{ fontFamily: `var(${font.heading})`, fontWeight: font.weight }}>{t(style.name)}</strong>
                  <small>{t(style.hint)}</small>
                  <i style={{ background: style.theme.accent }} />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h3 className="ed-h3">{t("Màu")}</h3>
        <ul className="ed-palettes">
          {PALETTES.map((item) => (
            <li key={item.id}><button type="button" title={t(item.name)} aria-label={t("Bảng màu {}", t(item.name))} aria-pressed={now.bg === item.bg && now.accent === item.accent} onClick={() => onChange({ bg: item.bg, text: item.text, accent: item.accent })}>
              <i style={{ background: item.bg }} /><i style={{ background: item.text }} /><i style={{ background: item.accent }} />
            </button></li>
          ))}
        </ul>
        <div className="ed-colors">
          {COLORS.map(([key, label]) => <label key={key}><input type="color" value={now[key]} onChange={(event) => onChange({ [key]: event.target.value }, `color-${key}`)} />{t(label)}</label>)}
        </div>
        {contrast(now.bg, now.text) < 4.5 && <p className="ed-warn">{t("Chữ và nền đang gần màu nhau, người xem sẽ khó đọc.")}</p>}
        {contrast(now.bg, now.accent) < 3 && <p className="ed-warn">{t("Màu nhấn đang chìm vào nền. Chọn màu đậm hoặc sáng hơn nhé.")}</p>}
      </section>
      <section>
        <h3 className="ed-h3">{t("Chữ")}</h3>
        <ul className="ed-fonts">
          {FONTS.map((font) => (
            <li key={font.id}><button type="button" aria-pressed={now.font === font.id} onClick={() => onChange({ font: font.id })}>
              <span style={{ fontFamily: `var(${font.heading})`, fontWeight: font.weight }}>{font.name}</span><small>{t(font.hint)}</small>
            </button></li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="ed-h3">{t("Ngôn ngữ của trang")}</h3>
        <p className="ed-hint">{t("Người xem luôn thấy trang bằng ngôn ngữ này. Câu ví dụ đổi theo, câu bạn đã viết giữ nguyên.")}</p>
        <div className="ed-segment" role="group" aria-label={t("Ngôn ngữ của trang")}>{LOCALES.map((item) => <button key={item.id} type="button" lang={item.tag} aria-pressed={pageLang(theme) === item.id} onClick={() => onLang(item.id)}>{item.name}</button>)}</div>
      </section>
      <section>
        <h3 className="ed-h3">{t("Không khí lễ")}</h3>
        <p className="ed-hint">{t("Vào {}, trang có lời chúc cùng hiệu ứng của dịp lễ lúc mới mở, hết lễ tự trở lại như cũ.", FESTIVALS.map((item) => t(item.name)).join(", "))}</p>
        <label className="ed-check"><input type="checkbox" checked={theme.festival === "on"} onChange={(event) => {
          onChange({ festival: event.target.checked ? "on" : "off" });
          setShow(event.target.checked ? comingFestival(Date.now()) : undefined);
        }} />{t("Bật trên portfolio này")}</label>
        {show && <PortfolioFestival key={show.day} time={show} lang={pageLang(theme)} />}
      </section>
      <section>
        <h3 className="ed-h3">Animation</h3>
        <div className="ed-chips" role="group" aria-label={t("Chuyển động của cả trang")}>{ANIMATE.map(([id, label]) => <button key={id} type="button" aria-pressed={(theme.animate || "auto") === id} onClick={() => onChange({ animate: id })}>{t(label)}</button>)}</div>
        <p className="ed-hint">{t("Khối nào bạn đã tự chọn riêng thì giữ nguyên lựa chọn đó.")}</p>
      </section>
      <section>
        <h3 className="ed-h3">{t("Dạo phố")}</h3>
        <p className="ed-hint">{t("Thêm một cách xem như trò chơi: người xem dắt nhân vật đi qua con phố, mỗi căn nhà mở ra một phần của trang. Trang thường vẫn như cũ.")}</p>
        <label className="ed-check"><input type="checkbox" checked={theme.game === "on"} onChange={(event) => onChange({ game: event.target.checked ? "on" : "off" })} />{t("Bật trên portfolio này")}</label>
        {theme.game === "on" && <p className="ed-hint">{t("Xuất bản xong, trang có nút Dạo phố ở góc dưới.")}</p>}
      </section>
      {choice(t("Góc"), "radius", RADII)}
      {choice(t("Khoảng cách"), "density", DENSITIES)}
    </div>
  );
}
