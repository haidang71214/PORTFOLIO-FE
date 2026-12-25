import type { ProfileData } from "@/types";

/** Ảnh đại diện mặc định: chữ cái đầu của tên, dùng khi user chưa tải ảnh lên. */
export function initialAvatar(name: string): string {
  const initial = (Array.from(name.trim())[0] ?? "?")
    .toUpperCase()
    .replace(/[<>&"']/g, "?");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#6b6378"/><text x="150" y="150" dy=".35em" text-anchor="middle" font-family="sans-serif" font-size="140" fill="#fff">${initial}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Các link mạng xã hội mà user đã điền. */
export function socialLinks(portfolio?: Partial<ProfileData> | null) {
  return [
    { label: "GitHub", href: portfolio?.github },
    { label: "LinkedIn", href: portfolio?.linkedin },
    { label: "Website", href: portfolio?.website },
  ].filter((link): link is { label: string; href: string } => !!link.href);
}
