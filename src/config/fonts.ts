import { Be_Vietnam_Pro as FontSans, Fira_Code as FontMono } from "next/font/google";

// Font phải có bộ chữ tiếng Việt, nếu không dấu sẽ hiện bằng font khác
export const fontSans = FontSans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

export const fontMono = FontMono({
  subsets: ["latin"],
  variable: "--font-mono",
});
