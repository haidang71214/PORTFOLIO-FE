import { cache } from "react";
import { BASE_URL } from "@/constants";
import { builderEndpoint, siteEndpoint } from "@/constants/endpoints";
import type { PublicPage } from "./types";

export const loadPage = cache(async (slug: string): Promise<PublicPage | null> => {
  // Trang phải đổi ngay sau khi chủ trang xuất bản hoặc tắt link
  const response = await fetch(`${BASE_URL}${builderEndpoint.PUBLIC_PAGE(slug)}`, { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Chưa tải được portfolio");
  return (await response.json()).data;
});

/** Địa chỉ chính của web, trống khi quản trị viên chưa điền */
export async function loadAddress(): Promise<string> {
  try {
    const response = await fetch(`${BASE_URL}${siteEndpoint.ADDRESS}`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    return response.ok ? (await response.json()).data.address : "";
  } catch {
    return "";
  }
}
