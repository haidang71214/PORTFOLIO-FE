import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { portfolioPaths } from "@/builder/game/paths";
import { Town } from "@/builder/game/Town";
import { loadPage } from "@/builder/load";
import { pageLang } from "@/builder/theme";
import { VisitCounter } from "@/builder/VisitCounter";
import { pageTranslate } from "@/i18n/page-words";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await loadPage((await params).slug);
  if (!page) return { title: "Không tìm thấy portfolio" };
  // Máy tìm kiếm chỉ cần trang thường, nội dung hai nơi giống nhau
  return { title: { absolute: pageTranslate(pageLang(page.doc.theme))("Dạo phố cùng {}", page.data.owner.username) }, robots: { index: false } };
}

export default async function GamePage({ params }: Props) {
  const page = await loadPage((await params).slug);
  if (!page) notFound();
  const { home: back } = await portfolioPaths(page.slug, page.domain);
  if (page.doc.theme.game !== "on") redirect(back);
  const lang = pageLang(page.doc.theme);
  return <>
    <Town page={page} lang={lang} back={back} />
    {page.countVisits && <VisitCounter slug={page.slug} lang={lang} />}
  </>;
}
