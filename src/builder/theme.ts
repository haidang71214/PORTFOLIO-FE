import type { CSSProperties } from "react";
import type { PageTheme } from "./types";
import { isLocale, type Locale } from "@/i18n/core";

export interface Palette {
  id: string;
  name: string;
  bg: string;
  text: string;
  accent: string;
}

export const PALETTES: Palette[] = [
  { id: "giay", name: "Giấy trắng", bg: "#ffffff", text: "#1b1f24", accent: "#1f5eff" },
  { id: "la", name: "Lá non", bg: "#f3f7f0", text: "#16281c", accent: "#1d7a46" },
  { id: "bien", name: "Biển sớm", bg: "#eef5f8", text: "#0e2a38", accent: "#00728f" },
  { id: "hong", name: "Hồng phấn", bg: "#fdf1f3", text: "#3a1420", accent: "#c2255c" },
  { id: "nang", name: "Nắng trưa", bg: "#fffbe8", text: "#2b2405", accent: "#8a6100" },
  { id: "da", name: "Đá xám", bg: "#eceef0", text: "#22272b", accent: "#3b4a57" },
  { id: "oaihuong", name: "Oải hương", bg: "#f4f2fb", text: "#231c3d", accent: "#5b3fc4" },
  { id: "gach", name: "Gạch nung", bg: "#f8f3f1", text: "#2e1a14", accent: "#a63a1f" },
  { id: "dem", name: "Đêm xanh", bg: "#0f1b2d", text: "#e8eef7", accent: "#7cc0ff" },
  { id: "rung", name: "Rừng đêm", bg: "#10241c", text: "#e6f2ea", accent: "#8fd9a8" },
  { id: "than", name: "Than ấm", bg: "#26211f", text: "#f5eeea", accent: "#ffb38a" },
  { id: "man", name: "Mận chín", bg: "#2a1426", text: "#f8eaf4", accent: "#f59ad0" },
];

export const FONTS = [
  { id: "bevietnam", name: "Be Vietnam Pro", hint: "Gọn, dễ đọc", heading: "--f-bevietnam", body: "--f-bevietnam", weight: 700 },
  { id: "lora", name: "Lora", hint: "Có chân, trang nhã", heading: "--f-lora", body: "--f-lora", weight: 600 },
  { id: "bricolage", name: "Bricolage", hint: "Cá tính, hơi nghịch", heading: "--f-bricolage", body: "--f-bevietnam", weight: 700 },
  { id: "playfair", name: "Playfair", hint: "Tạp chí, tương phản cao", heading: "--f-playfair", body: "--f-bevietnam", weight: 600 },
  { id: "lexend", name: "Lexend", hint: "Tròn, thân thiện", heading: "--f-lexend", body: "--f-lexend", weight: 600 },
  { id: "archivo", name: "Archivo", hint: "Chắc, mạnh", heading: "--f-archivo", body: "--f-archivo", weight: 800 },
  { id: "grenze", name: "Grenze Gotisch", hint: "Cổ tích, huyền ảo", heading: "--f-grenze", body: "--f-bevietnam", weight: 600 },
  { id: "baloo", name: "Baloo", hint: "Mập, vui", heading: "--f-baloo", body: "--f-baloo", weight: 800 },
  { id: "vt323", name: "VT323", hint: "Chữ game cổ điển", heading: "--f-vt323", body: "--f-chakra", weight: 400 },
  { id: "patrick", name: "Patrick Hand", hint: "Viết tay", heading: "--f-patrick", body: "--f-mali", weight: 400 },
  { id: "yeseva", name: "Yeseva One", hint: "Cổ điển, sang", heading: "--f-yeseva", body: "--f-bevietnam", weight: 400 },
  { id: "anton", name: "Anton", hint: "Chữ áp phích", heading: "--f-anton", body: "--f-archivo", weight: 400 },
  { id: "chakra", name: "Chakra Petch", hint: "Kỹ thuật, góc cạnh", heading: "--f-chakra", body: "--f-chakra", weight: 600 },
  { id: "newsreader", name: "Newsreader", hint: "Nhẹ, điềm tĩnh", heading: "--f-newsreader", body: "--f-mulish", weight: 400 },
] as const;

export const RADII = [
  { id: "vuong", name: "Vuông", value: "0px" },
  { id: "nhe", name: "Bo nhẹ", value: "8px" },
  { id: "tron", name: "Bo tròn", value: "20px" },
] as const;

export const DENSITIES = [
  { id: "gon", name: "Gọn", value: "0.65" },
  { id: "vua", name: "Vừa", value: "1" },
  { id: "thoang", name: "Thoáng", value: "1.4" },
] as const;

export const DEFAULT_THEME: Required<Omit<PageTheme, "profession" | "lang" | "festival" | "game" | "animate">> = {
  style: "phong-tranh",
  bg: PALETTES[0].bg,
  text: PALETTES[0].text,
  accent: PALETTES[0].accent,
  font: "bevietnam",
  radius: "nhe",
  density: "vua",
};

const HEX = /^#[0-9a-f]{6}$/i;
const color = (value: string | undefined, fallback: string) => (value && HEX.test(value) ? value : fallback);

export function luminance(hex: string): number {
  const channel = (start: number) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const onColor = (hex: string) => (contrast(hex, "#ffffff") >= contrast(hex, "#14171a") ? "#ffffff" : "#14171a");

const mix = (from: string, to: string, share: number) => `#${[1, 3, 5].map((at) => {
  const [a, b] = [from, to].map((hex) => parseInt(hex.slice(at, at + 2), 16));
  return Math.round(a + (b - a) * share).toString(16).padStart(2, "0");
}).join("")}`;

/** Màu nhấn khi dùng làm chữ: pha dần về màu chữ cho tới khi đọc được trên nền */
function readable(accent: string, bg: string, text: string): string {
  for (let share = 0; share < 1; share += 0.1) {
    const mixed = mix(accent, text, share);
    if (contrast(mixed, bg) >= 5) return mixed;
  }
  return text;
}

/** Font của trang không có chữ Hán, nên trang tiếng Trung mượn font có sẵn trong máy */
const FALLBACK = `"PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif`;

/** Biến CSS mà mọi khối dùng, tính từ ba màu người dùng chọn */
export function themeVars(theme: PageTheme): CSSProperties {
  const bg = color(theme.bg, DEFAULT_THEME.bg);
  const text = color(theme.text, DEFAULT_THEME.text);
  const accent = color(theme.accent, DEFAULT_THEME.accent);
  const font = FONTS.find((item) => item.id === theme.font) ?? FONTS[0];
  const radius = RADII.find((item) => item.id === theme.radius) ?? RADII[1];
  const density = DENSITIES.find((item) => item.id === theme.density) ?? DENSITIES[1];
  return {
    "--pf-bg": bg,
    "--pf-text": text,
    "--pf-accent": accent,
    "--pf-on-accent": onColor(accent),
    "--pf-accent-text": readable(accent, bg, text),
    "--pf-on-text": onColor(text),
    "--pf-dark": luminance(bg) < luminance(text) ? bg : text,
    "--pf-light": luminance(bg) < luminance(text) ? text : bg,
    "--pf-heading": `var(${font.heading}), ${FALLBACK}`,
    "--pf-body": `var(${font.body}), ${FALLBACK}`,
    "--pf-weight": font.weight,
    "--pf-radius": radius.value,
    "--pf-space": density.value,
    colorScheme: luminance(bg) < 0.2 ? "dark" : "light",
  } as CSSProperties;
}

/** Trang làm trước khi có nhiều ngôn ngữ đều là tiếng Việt */
export const pageLang = (theme: PageTheme): Locale => isLocale(theme.lang) ? theme.lang : "vi";
