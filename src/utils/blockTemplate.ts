import type { ThemeTemplate } from "@/types";

/** Trang ghép nằm trong mẫu trên server. Giao diện kiểu cũ không có khối nào thì trả về null */
export function templateDoc<T extends { blocks: unknown[] }>(item: ThemeTemplate): T | null {
  const raw = (item as { default_config?: unknown }).default_config ?? item.defaultConfig;
  try {
    const doc = (typeof raw === "string" ? JSON.parse(raw) : raw) as T | null | undefined;
    return Array.isArray(doc?.blocks) && doc.blocks.length ? doc : null;
  } catch {
    return null;
  }
}
