import { cache } from "react";
import { BASE_URL } from "@/constants";
import { builderEndpoint } from "@/constants/endpoints";
import type { PublicPage } from "./types";

export const loadPage = cache(async (slug: string): Promise<PublicPage | null> => {
  // Trang phải đổi ngay sau khi chủ trang xuất bản hoặc tắt link
  const response = await fetch(`${BASE_URL}${builderEndpoint.PUBLIC_PAGE(slug)}`, { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Chưa tải được portfolio");
  return (await response.json()).data;
});
