import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { TownLink } from "@/builder/game/TownLink";
import { MadeWith } from "@/builder/MadeWith";
import { PageView } from "@/builder/PageView";
import { loadAddress, loadPage } from "@/builder/load";
import { sharePicture } from "@/builder/share";
import { pageLang } from "@/builder/theme";
import { VisitCounter } from "@/builder/VisitCounter";
import { str } from "@/builder/utils";
import { loadFestivals } from "@/festival/load";
import { PortfolioFestival } from "@/festival/PortfolioFestival";
import { pageTranslate } from "@/i18n/page-words";

type Props = { params: Promise<{ slug: string }> };

/** Địa chỉ người xem đang mở, dùng khi quản trị viên chưa điền địa chỉ web */
async function openedAt() {
  const from = await headers();
  return `${from.get("x-forwarded-proto") ?? "http"}://${from.get("host") ?? "localhost:8080"}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await loadPage((await params).slug);
  if (!page) return { title: "Không tìm thấy portfolio" };
  const { owner } = page.data;
  const t = pageTranslate(pageLang(page.doc.theme));
  const hero = page.doc.blocks.find((block) => block.type === "hero");
  const title = owner.title ? `${owner.username}, ${owner.title}` : owner.username;
  const description = (hero && str(hero.props, "body")) || owner.bio || t("Portfolio của {}", owner.username);
  const picture = sharePicture(page.doc, page.data);
  const image = { url: "url" in picture ? picture.url : `/p/${page.slug}/share.jpg`, width: 1200, height: 630, alt: title };
  return {
    title: { absolute: title },
    description,
    // Tên miền riêng là địa chỉ chính, để máy tìm kiếm không coi là hai trang trùng nhau
    ...(page.domain && { alternates: { canonical: `https://${page.domain}` } }),
    metadataBase: new URL(page.domain ? `https://${page.domain}` : (await loadAddress()) || (await openedAt())),
    openGraph: { title, description, type: "profile", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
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
