import type { BlockType, Variant } from "./catalog";

/** Kiểu trình bày để lọc kho khối. Mẫu không có tên trong danh sách nào thì là kiểu gọn gàng */
export const TRAITS = [
  { id: "gon", name: "Gọn gàng" },
  { id: "chu", name: "Chữ khổ lớn" },
  { id: "tranh", name: "Tranh ảnh lớn" },
  { id: "giay", name: "Giấy và đồ thủ công" },
  { id: "do-vat", name: "Như đồ vật thật" },
] as const;

const LISTS: Record<string, Record<string, string>> = {
  chu: {
    route: "days",
    hero: "left rise roles runner letters inkname index", intro: "bigfirst underline wheel", stats: "big roll ticker sentence", cta: "ticker", skills: "cloud marquee", experience: "years", education: "table", services: "sweep",
    projects: "list follow", testimonials: "single giant", awards: "big", logos: "sentence", techstack: "names", code: "big", articles: "headlines", metrics: "giant billboard", text: "lead light rising crawl", quote: "big words full wave fill run orbit",
    faq: "big", contact: "big run", social: "run roll", cv: "cover", divider: "ticker tape", footer: "big run block",
  },
  tranh: {
    screens: "tour trio desk long wall", route: "map", interview: "portrait subtitles",
    hero: "cover portrait tilt magazine window torch strips sunrise curtain split", intro: "photo reveal", skills: "orbit", projects: "grid feature alternating masonry spotlight stack drag mosaic zoom stories slats ring pinned drift posters",
    gallery: "grid masonry strip mosaic drift coverflow swipe slow turns lens columns honeycomb arches viewer", casestudy: "cover pinned", video: "wide theater strip", beforeafter: "slider side wiper peek turn", layers: "wide full arch round",
    testimonials: "split", articles: "lead covers", moodboard: "collage afloat", showreel: "cinema shots cutlist beam", character: "sheet lineup turn entrance", process: "final film scrub sheets slices peel", games: "shelf feature flow marathon", storyboard: "panels play reel unroll",
  },
  giay: {
    hero: "taped postcard", intro: "letter", stats: "tickets stamps ledger", cta: "ticket envelope seal path", skills: "patches", experience: "chapters folders receipt", education: "diploma notebook", services: "tags",
    projects: "desk ledger", gallery: "salon framed book puzzle", casestudy: "notes dossier", testimonials: "wall notes press", certificates: "framed stamps seals clipboard fan", awards: "ribbons", logos: "stickers", code: "printout", articles: "clippings front pressrun line", research: "pages drawer marker abstract",
    moodboard: "pins paint cards", character: "passport card", process: "easel", storyboard: "comic flip", text: "letter newsprint typed dropcap", quote: "postcard", faq: "notes", table: "receipt menu", contact: "envelope postcard card", social: "stickers", cv: "paper folder", divider: "stitch scallop", menu: "tabs", footer: "sign",
  },
  "do-vat": {
    chart: "jars coins", route: "passes", interview: "tape",
    hero: "terminal curtain", intro: "badge", stats: "flap cube roll", cta: "envelope chat", skills: "pile knobs stars keys books equalizer", experience: "train stairs", education: "pile board route", services: "flip belt doors fan menu",
    gallery: "film lens book", video: "theater tv", testimonials: "texting drum bubbles shuffle", awards: "medals podium plaques spots", logos: "slots", techstack: "periodic spines circuit boot belts", code: "windows typing panel", articles: "broadcast", metrics: "odometer balloons peaks scoreboard",
    research: "drawer", showreel: "slate beam", character: "select card passport", process: "easel film", games: "start discs cartridge", text: "chalk typed", quote: "neon speech", faq: "chat flip", table: "departures", contact: "ringing compose lanyard", social: "dock orbit", divider: "beads stars pulse", footer: "stars",
  },
};

export const hasTrait = (type: BlockType, variant: Variant, trait: string): boolean => {
  const inside = (list: string) => LISTS[list][type.id]?.split(" ").includes(variant.id) ?? false;
  return trait === "gon" ? !Object.keys(LISTS).some(inside) : inside(trait);
};
