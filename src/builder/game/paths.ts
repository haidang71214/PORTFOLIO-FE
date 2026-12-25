import { headers } from "next/headers";

/** Trên tên miền riêng, portfolio nằm ngay ở gốc chứ không ở /p/<tên> */
export async function portfolioPaths(slug: string, domain?: string | null) {
  const host = (await headers()).get("host")?.split(":")[0];
  return domain && host === domain ? { home: "/", game: "/game" } : { home: `/p/${slug}`, game: `/p/${slug}/game` };
}
