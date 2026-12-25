import type { Locale } from "@/i18n/core";
import { pageTranslate } from "@/i18n/page-words";
import { portfolioPaths } from "./paths";

/** Nút nhỏ ở góc portfolio, mở con phố */
export async function TownLink({ slug, domain, lang }: { slug: string; domain?: string | null; lang: Locale }) {
  return (
    <a href={(await portfolioPaths(slug, domain)).game} className="pf-town-link">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/manh/pho-hoi-an/nha-san-hoa.webp" alt="" width={46} height={39} />{pageTranslate(lang)("Dạo phố")}
    </a>
  );
}
