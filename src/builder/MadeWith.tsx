import { loadAddress } from "@/builder/load";
import type { Locale } from "@/i18n/core";
import { pageTranslate } from "@/i18n/page-words";

/** Dòng nhỏ cuối portfolio của gói thường */
export async function MadeWith({ lang }: { lang: Locale }) {
  const [before, after] = pageTranslate(lang)("Làm bằng {}", "|").split("|");
  return <p className="pf-foot">{before}<a href={(await loadAddress()) || "/"}>DenDen</a>{after}</p>;
}
