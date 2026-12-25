import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TownLink } from "@/builder/game/TownLink";
import { MadeWith } from "@/builder/MadeWith";
import { PageView } from "@/builder/PageView";
import { loadPage } from "@/builder/load";
import { pageLang } from "@/builder/theme";
import { VisitCounter } from "@/builder/VisitCounter";
import { str } from "@/builder/utils";
import { loadFestivals } from "@/festival/load";
import { PortfolioFestival } from "@/festival/PortfolioFestival";
import { pageTranslate } from "@/i18n/page-words";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await loadPage((await params).slug);
  if (!page) return { title: "Không tìm thấy portfolio" };
  const { owner } = page.data;
  const t = pageTranslate(pageLang(page.doc.theme));
  const hero = page.doc.blocks.find((block) => block.type === "hero");
  const title = owner.title ? `${owner.username}, ${owner.title}` : owner.username;
  const description = (hero && str(hero.props, "body")) || owner.bio || t("Portfolio của {}", owner.username);
  const image = (hero && str(hero.props, "image")) || owner.images_url;
  return {
    title: { absolute: title },
    description,
    // Tên miền riêng là địa chỉ chính, để máy tìm kiếm không coi là hai trang trùng nhau
    ...(page.domain && { alternates: { canonical: `https://${page.domain}` } }),
    openGraph: { title, description, type: "profile", ...(image?.startsWith("https://") && { images: [image] }) },
  };
}

export default async function PublicPortfolio({ params }: Props) {
  const page = await loadPage((await params).slug);
  if (!page) notFound();
  const { theme } = page.doc;
  return <>
    <PageView doc={page.doc} data={page.data} />
    {theme.game === "on" && <TownLink slug={page.slug} domain={page.domain} lang={pageLang(theme)} />}
    {!page.pro && <MadeWith lang={pageLang(theme)} />}
    {page.countVisits && <VisitCounter slug={page.slug} lang={pageLang(theme)} />}
    {theme.festival === "on" && <PortfolioFestival choices={await loadFestivals()} lang={pageLang(theme)} />}
  </>;
}
