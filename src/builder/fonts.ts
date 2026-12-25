import {
  Grenze_Gotisch,
  Baloo_2,
  VT323,
  Patrick_Hand,
  Mali,
  Yeseva_One,
  Anton,
  Chakra_Petch,
  Newsreader,
  Mulish,
  Archivo,
  Be_Vietnam_Pro,
  Bricolage_Grotesque,
  JetBrains_Mono,
  Lexend,
  Lora,
  Playfair_Display,
} from "next/font/google";

// Font của trang portfolio, chỉ tải khi trang thật sự dùng tới
const beVietnam = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "700"], variable: "--f-bevietnam", preload: false });
const lora = Lora({ subsets: ["latin", "vietnamese"], variable: "--f-lora", preload: false });
const bricolage = Bricolage_Grotesque({ subsets: ["latin", "vietnamese"], variable: "--f-bricolage", preload: false });
const playfair = Playfair_Display({ subsets: ["latin", "vietnamese"], variable: "--f-playfair", preload: false });
const lexend = Lexend({ subsets: ["latin", "vietnamese"], variable: "--f-lexend", preload: false });
const archivo = Archivo({ subsets: ["latin", "vietnamese"], variable: "--f-archivo", preload: false });
const mono = JetBrains_Mono({ subsets: ["latin", "vietnamese"], variable: "--f-mono", preload: false });
const grenze = Grenze_Gotisch({ subsets: ["latin", "vietnamese"], variable: "--f-grenze", preload: false });
const baloo = Baloo_2({ subsets: ["latin", "vietnamese"], variable: "--f-baloo", preload: false });
const vt323 = VT323({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--f-vt323", preload: false });
const patrick = Patrick_Hand({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--f-patrick", preload: false });
const mali = Mali({ subsets: ["latin", "vietnamese"], weight: ["400", "600"], variable: "--f-mali", preload: false });
const yeseva = Yeseva_One({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--f-yeseva", preload: false });
const anton = Anton({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--f-anton", preload: false });
const chakra = Chakra_Petch({ subsets: ["latin", "vietnamese"], weight: ["400", "600"], variable: "--f-chakra", preload: false });
const newsreader = Newsreader({ subsets: ["latin", "vietnamese"], variable: "--f-newsreader", preload: false });
const mulish = Mulish({ subsets: ["latin", "vietnamese"], variable: "--f-mulish", preload: false });

export const portfolioFonts = [beVietnam, lora, bricolage, playfair, lexend, archivo, mono, grenze, baloo, vt323, patrick, mali, yeseva, anton, chakra, newsreader, mulish]
  .map((font) => font.variable)
  .join(" ");
