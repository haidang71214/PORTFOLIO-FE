import type { Translate } from "@/i18n/core";
import type { BlockProps, Item } from "./types";

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/** Chỉ cho phép link web, email, điện thoại và link trong trang */
export function safeHref(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const url = value.trim();
  if (/^#[\w-]*$/.test(url)) return url;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(url)) return url;
  // Người dùng hay gõ thiếu https://
  if (/^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(url)) return `https://${url}`;
  return undefined;
}

export const isImageSrc = (value: unknown): value is string =>
  typeof value === "string" && /^(https?:\/\/|blob:|\/(?!\/))/i.test(value);

const SCENE = /^scene:([\w-]{1,60})$/;
/** Ảnh trong khối có thể là một cảnh người dùng tự ghép, ghi là scene:<mã component> */
export const sceneIdOf = (value: unknown) => typeof value === "string" ? SCENE.exec(value)?.[1] : undefined;
export const isPicture = (value: unknown): value is string => isImageSrc(value) || !!sceneIdOf(value);

export const str = (props: BlockProps, key: string): string => {
  const value = props[key];
  return typeof value === "string" ? value : "";
};

export const list = (props: BlockProps, key = "items"): Item[] => {
  const value = props[key];
  if (!Array.isArray(value)) return [];
  return (value as unknown[]).filter((item): item is Item => typeof item === "object" && item !== null);
};

export const strings = (props: BlockProps, key: string): string[] => {
  const value = props[key];
  return Array.isArray(value) ? (value as unknown[]).filter((item): item is string => typeof item === "string") : [];
};

export const year = (date?: string | null) => (date ? String(new Date(date).getFullYear()) : "");

export const monthYear = (date?: string | null) => {
  if (!date) return "";
  const value = new Date(date);
  return Number.isNaN(value.getTime()) ? "" : `${value.getUTCMonth() + 1}/${value.getUTCFullYear()}`;
};

export const period = (t: Translate, start?: string | null, end?: string | null) =>
  !start ? monthYear(end) : end ? t("{} đến {}", monthYear(start), monthYear(end)) : t("{} đến nay", monthYear(start));

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");

/** Link YouTube hoặc Vimeo thành link nhúng, link khác thì bỏ qua */
export function embedUrl(value: string): string | null {
  const youtube = value.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`;
  const vimeo = value.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return vimeo ? `https://player.vimeo.com/video/${vimeo[1]}` : null;
}
