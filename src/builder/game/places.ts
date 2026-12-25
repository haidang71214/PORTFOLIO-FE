import { blockType } from "../catalog";
import type { Block, PageDoc, PortfolioData } from "../types";
import { str } from "../utils";

/** Cả con phố cao bấy nhiêu, mọi số đo dưới đây tính theo khung này */
export const TOWN_H = 1024;
/** Chân nhà, và dải đường nhân vật đi được */
export const HOUSE_FOOT = 742;
export const ROAD: [far: number, near: number] = [768, 858];
const GAP = 640;
const FIRST = 620;

export interface Landmark { src: string; w: number; h: number; sway?: boolean }
export interface Place extends Landmark { id: string; block: Block; name: string; x: number }
export interface Prop extends Landmark { id: string; x: number; y: number; flip: boolean }

const town = (file: string, w: number, h: number, size: number, sway = false): Landmark =>
  ({ src: `/art/manh/${file}.webp`, w: Math.round(w * size), h: Math.round(h * size), ...(sway && { sway }) });

const HOME = town("pho-hoi-an/nha-san-hoa", 381, 321, 1.2);
const TALL = town("pho-hoi-an/nha-ong", 233, 517, 1);
const LOW = town("pho-hoi-an/nha-san-hoa", 381, 321, 1);
const BANYAN = town("pho-hoi-an/cay-da", 464, 480, 1.2, true);
const CART = town("pho-hoi-an/xe-hang", 251, 301, 0.8);
const TRELLIS = town("cay-la/gian-hoa", 302, 271, 1);

/** Mỗi nhóm khối có một kiểu chỗ dừng riêng, để nhìn từ xa đã đoán được bên trong */
const LANDMARKS: Record<string, Landmark[]> = {
  "mo-dau": [HOME, LOW],
  "nghe-nghiep": [BANYAN, LOW],
  "san-pham": [TALL, LOW],
  "uy-tin": [TRELLIS, TALL],
  "theo-nganh": [CART, TALL],
  "noi-dung": [LOW, TRELLIS],
  "lien-he": [HOME],
};
const BACK = [town("pho-hoi-an/cay-cau", 201, 504, 1, true), town("cay-la/phuong", 397, 372, 0.9, true), town("pho-hoi-an/cot-dien", 179, 433, 1), town("cay-la/lieu", 329, 344, 0.9, true), town("pho-hoi-an/hoa-giay", 350, 378, 0.8, true), town("cay-la/dua", 269, 366, 1, true)];
const FRONT = [town("pho-hoi-an/chau-cay", 256, 227, 0.55), town("pho-hoi-an/xe-dap", 337, 232, 0.55), town("pho-hoi-an/meo", 105, 161, 0.5), town("cay-la/bui-hoa", 307, 226, 0.6, true)];

const SKIP = new Set(["menu", "footer", "divider", "cta"]);

export function layoutTown(doc: PageDoc, data: PortfolioData, nameOf: (text: string) => string) {
  const seen: Record<string, number> = {};
  const places: Place[] = doc.blocks.filter((block) => {
    const type = blockType(block.type);
    return type && !block.hidden && !SKIP.has(block.type) && (!type.source || data[type.source].length > 0);
  }).map((block, index) => {
    const { group, name } = blockType(block.type)!;
    const kinds = LANDMARKS[group] ?? [LOW, TALL];
    const nth = seen[group] = (seen[group] ?? -1) + 1;
    // Khối ảnh bìa là nhà của chủ trang, tên chủ trang nằm trên bảng
    const label = block.type === "hero" ? data.owner.username : str(block.props, "title") || nameOf(name);
    return { id: block.id, block, name: label, x: FIRST + index * GAP, ...kinds[nth % kinds.length] };
  });
  const width = FIRST + Math.max(places.length - 1, 0) * GAP + 760;
  const props: Prop[] = Array.from({ length: places.length + 1 }, (_, index) => {
    const x = FIRST + (index - 0.5) * GAP;
    const back = BACK[(index * 5) % BACK.length];
    const front = FRONT[(index * 3) % FRONT.length];
    return [
      { id: `b${index}`, x: x + ((index * 37) % 60) - 30, y: HOUSE_FOOT - 6, flip: index % 2 === 1, ...back },
      { id: `f${index}`, x: x + ((index * 53) % 90) - 45, y: HOUSE_FOOT + 22, flip: index % 2 === 0, ...front },
    ];
  }).flat();
  return { places, props, width };
}
