import { blockType } from "./catalog";
import { BUILT_IN, type PageTemplate } from "./templates";
import type { Block } from "./types";
import { uid } from "./utils";

/** Cụm khối lấy từ những mẫu được nhận xét là đẹp: [mẫu, các khối đứng liền nhau dạng loại/kiểu] */
const PICKED: [template: string, blocks: string][] = [
  // Công nghệ
  ["giao-hang-dem-mua", "projects/stories stats/tickets techstack/belts"],
  ["ca-voi", "metrics/odometer techstack/periodic research/findings"],
  ["tiem-sach-mo", "projects/feature quote/run code/windows"],
  ["vuon-may-chu", "techstack/boot projects/stack code/lit"],
  ["tram-vu-tru", "techstack/layers projects/alternating code/typing"],
  ["nam-nhan-vat", "games/flow text/aside storyboard/comic"],
  ["vi-cam", "quote/wave games/discs table/departures"],
  // Kinh tế
  ["day-nha-pho", "metrics/peaks projects/stack casestudy/dossier"],
  ["so-sach-chu-tiem", "text/chalk projects/desk table/receipt"],
  ["vuon-san-thuong", "metrics/balloons projects/spotlight services/belt"],
  ["cang-song", "stats/ledger projects/alternating casestudy/cover"],
  ["dai-quan-sat", "stats/roll projects/feature metrics/tiles"],
  ["pho-di-bo", "stats/ticker projects/slats research/drawer"],
  ["kinh-te", "chart/line projects/mosaic chart/heat"],
  ["kinh-te-tap-chi", "chart/race articles/covers chart/slope"],
  // Báo chí
  ["nguoi-tren-song", "text/dropcap articles/headlines quote/words"],
  ["sau-con-mua", "projects/mosaic storyboard/reel awards/credits"],
  ["rua-bien", "metrics/odometer articles/broadcast projects/ring"],
  ["mua-lan-dem", "articles/line gallery/coverflow quote/orbit"],
  ["tau-dem", "articles/front projects/pinned quote/fill"],
  ["bao-chi", "route/map interview/subtitles articles/lead"],
  ["bao-chi-ap-phich", "articles/pressrun interview/tape route/passes"],
  // Nghề khác
  ["thanh-pho", "stats/flap projects/slats character/passport"],
  ["ky-tuc-xa", "projects/slats education/route skills/equalizer"],
  ["may", "intro/letter research/marker projects/desk"],
  ["hoi-dieu", "projects/drift metrics/billboard process/easel"],
  ["san-khau", "projects/stack table/simple quote/words"],
  ["xuong-vai", "gallery/mosaic moodboard/collage process/film"],
  ["marketing-hoat-hinh", "casestudy/turn chart/race projects/stack"],
  ["sinh-vien", "screens/tour projects/mosaic route/map"],
  ["giao-vien", "projects/desk chart/columns testimonials/notes"],
  ["y-te", "route/days chart/jars certificates/seals"],
  ["luat", "services/doors chart/waffle projects/feature"],
  ["nhiep-anh-rung-dem", "gallery/mosaic route/map quote/neon"],
  ["hau-truong", "gallery/grid route/map interview/portrait"],
  ["tiem-toc", "services/menu route/days testimonials/texting"],
  ["nong-trai", "metrics/rings projects/alternating chart/line"],
  ["vo-duong", "text/rising route/map"],
  ["tiec-vuon", "gallery/arches intro/letter route/days"],
  ["tiem-dia", "gallery/coverflow table/simple interview/tape"],
  ["rinh-dom-dom", "gallery/viewer text/lead route/map"],
];

export interface Section { id: string; template: PageTemplate; at: number[] }

export const SECTIONS: Section[] = PICKED.flatMap(([id, wanted]) => {
  const template = BUILT_IN.find((item) => item.id === id);
  const at = wanted.split(" ").map((key) => template?.doc.blocks.findIndex((block) => `${block.type}/${block.variant}` === key) ?? -1);
  return template && !at.includes(-1) ? [{ id, template, at }] : [];
});

/** Mẫu của nghề đang chọn đứng trước */
export const sectionsFor = (profession?: string) => [...SECTIONS].sort((a, b) => Number(b.template.profession === profession) - Number(a.template.profession === profession));
export const partNames = ({ template, at }: Section) => at.map((index) => blockType(template.doc.blocks[index].type)?.name ?? "");

/** Khối để đặt vào trang. Nội dung ví dụ ở lại bản xem thử, như khi dùng cả mẫu */
export const sectionBlocks = (local: PageTemplate, at: number[]): Block[] => at.map((index) => ({ ...structuredClone(local.doc.blocks[index]), id: uid() }));
