import { Baloo_2 as FontHead, Be_Vietnam_Pro as FontSans, Fira_Code as FontMono } from "next/font/google";

// Font phải có bộ chữ tiếng Việt, nếu không dấu sẽ hiện bằng font khác
export const fontSans = FontSans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

// Chữ tròn, đậm, hợp nét vẽ của tranh trên web
export const fontHead = FontHead({
  subsets: ["latin", "vietnamese"],
  weight: ["700", "800"],
  variable: "--font-head",
});

export const fontMono = FontMono({
  subsets: ["latin"],
  variable: "--font-mono",
});
