import type { PageTheme } from "./types";

export interface ArtStyle {
  id: string;
  name: string;
  hint: string;
  /** Màu và font đi kèm, người dùng vẫn đổi lại được */
  theme: PageTheme;
}

const style = (id: string, name: string, hint: string, bg: string, text: string, accent: string, font: string, radius: string, density = "vua"): ArtStyle =>
  ({ id, name, hint, theme: { style: id, bg, text, accent, font, radius, density } });

/** Mỗi phong cách có chữ, màu, hình khối và chuyển động riêng. Phần CSS nằm ở styles.css */
export const ART_STYLES: ArtStyle[] = [
  style("phong-tranh", "Phòng tranh", "Nền sạch, tranh lớn", "#ffffff", "#1b1f24", "#1f5eff", "bevietnam", "nhe"),
  style("rung-dem", "Rừng đêm", "Tối, huyền ảo, ánh đèn", "#0e211d", "#f1ecd9", "#f3b94d", "grenze", "nhe", "thoang"),
  style("hoat-hinh", "Hoạt hình", "Màu rực, viền đậm, nảy", "#ffd84d", "#1d1a3a", "#e8442e", "baloo", "tron"),
  style("pixel", "Pixel", "Game cổ điển", "#1c1a3f", "#f3efff", "#ff9d5c", "vt323", "vuong"),
  style("phac-thao", "Sổ phác thảo", "Giấy vẽ, nét chì", "#f7f6f1", "#26345c", "#cf3f2b", "patrick", "nhe"),
  style("son-mai", "Sơn mài", "Đỏ son, vàng lá", "#6e0d10", "#fbeccb", "#eabf5f", "yeseva", "vuong", "thoang"),
  style("tap-chi", "Tạp chí", "Chữ có chân, nhiều cột", "#ffffff", "#17191c", "#a3142a", "playfair", "vuong"),
  style("ap-phich", "Áp phích", "Chữ khổng lồ, mảng màu", "#f2f0ea", "#101418", "#f0421c", "anton", "vuong", "gon"),
  style("ban-ve", "Bản vẽ kỹ thuật", "Lưới, đường kẻ, số đo", "#123c69", "#eaf2fb", "#ffd23f", "chakra", "vuong"),
  style("tinh-lang", "Tĩnh lặng", "Nhẹ, thoáng, dễ tin", "#f3f7f6", "#22332f", "#2f6b5e", "newsreader", "tron", "thoang"),
];

export const styleId = (value: string | undefined): string =>
  ART_STYLES.some((item) => item.id === value) ? value! : ART_STYLES[0].id;
