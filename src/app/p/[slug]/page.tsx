import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PageView } from "@/builder/PageView";
import { pageLang } from "@/builder/theme";
import type { PublicPage } from "@/builder/types";
import { VisitCounter } from "@/builder/VisitCounter";
import { str } from "@/builder/utils";
import { BASE_URL } from "@/constants";
import { builderEndpoint } from "@/constants/endpoints";
import { loadFestivals } from "@/festival/load";
import { PortfolioFestival } from "@/festival/PortfolioFestival";
import { pageTranslate } from "@/i18n/page-words";

type Props = { params: Promise<{ slug: string }> };

const loadPage = cache(async (slug: string): Promise<PublicPage | null> => {
  // Trang phải đổi ngay sau khi chủ trang xuất bản hoặc tắt link
  const response = await fetch(`${BASE_URL}${builderEndpoint.PUBLIC_PAGE(slug)}`, { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Chưa tải được portfolio");
  return (await response.json()).data;
});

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
    openGraph: { title, description, type: "profile", ...(image?.startsWith("https://") && { images: [image] }) },
  };
}

export default async function PublicPortfolio({ params }: Props) {
  const page = await loadPage((await params).slug);
  if (!page) notFound();
  const { theme } = page.doc;
  return <>
    <PageView doc={page.doc} data={page.data} />
    {page.countVisits && <VisitCounter slug={page.slug} lang={pageLang(theme)} />}
    {theme.festival === "on" && <PortfolioFestival choices={await loadFestivals()} lang={pageLang(theme)} />}
  </>;
}
