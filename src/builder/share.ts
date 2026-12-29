import { pageData } from "./own";
import { firstProps } from "./professions";
import type { PageDoc, PortfolioData } from "./types";
import { str } from "./utils";

const LANTERNS = "/art/dem-long-den.webp";
const ART = /^\/art\/[\w/-]+\.webp$/;
const CLOUD = /^(https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/)(.+)$/;

/** Ảnh hiện ra khi dán link vào Zalo, Facebook: ảnh bìa, không có thì ảnh dự án đầu, rồi tới tranh của nghề */
function pictureOf(doc: PageDoc, data: PortfolioData) {
  const hero = doc.blocks.find((block) => block.type === "hero" && !block.hidden);
  const choices = [hero && str(hero.props, "image"), ...pageData(doc.blocks, data).projects.map((item) => item.thumbnail), firstProps("hero", doc.theme.profession).image];
  return choices.find((item): item is string => typeof item === "string" && (ART.test(item) || CLOUD.test(item))) ?? LANTERNS;
}

/** Tranh có sẵn phải đổi sang JPG vì nhiều app chat không đọc được WebP. Ảnh người dùng tải lên thì kho ảnh tự đổi */
export function sharePicture(doc: PageDoc, data: PortfolioData): { art: string } | { url: string } {
  const picture = pictureOf(doc, data);
  const [, start, rest] = CLOUD.exec(picture) ?? [];
  return start ? { url: `${start}c_fill,w_1200,h_630,f_jpg,q_auto/${rest}` } : { art: picture };
}
