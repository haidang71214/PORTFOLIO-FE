import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadPage } from "@/builder/load";
import { pageLang } from "@/builder/theme";
import { BASE_URL } from "@/constants";
import { siteEndpoint } from "@/constants/endpoints";
import { PrintSheet } from "./PrintSheet";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await loadPage((await params).slug);
  const { username, title } = page?.data.owner ?? {};
  // Trình duyệt lấy tên này làm tên tệp PDF
  return { title: { absolute: ["Portfolio", username, title].filter(Boolean).join(" - ") }, robots: { index: false } };
}

async function loadAddress(): Promise<string> {
  try {
    const response = await fetch(`${BASE_URL}${siteEndpoint.ADDRESS}`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    return response.ok ? (await response.json()).data.address : "";
  } catch {
    return "";
  }
}

export default async function PdfPage({ params }: Props) {
  const page = await loadPage((await params).slug);
  if (!page) notFound();
  return <PrintSheet page={page} address={await loadAddress()} lang={pageLang(page.doc.theme)} />;
}
