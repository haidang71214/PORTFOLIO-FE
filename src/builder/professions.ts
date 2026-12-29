import { blockType } from "./catalog";
import { ART_STYLES } from "./styles";
import type { BlockProps, Block, PageTheme } from "./types";
import { uid } from "./utils";

const art = (name: string) => `/art/${name}.webp`;

type Pick = [type: string, variant: string, props?: BlockProps];

export interface Profession {
  id: string;
  name: string;
  hint: string;
  theme: PageTheme;
  /** Trang mẫu cho người mới */
  page: Pick[];
  /** Các mẫu khác hợp với nghề này */
  more: [type: string, variant: string][];
}

/** Phong cách có sẵn, đổi thêm vài màu cho hợp nghề nếu cần */
const styled = (id: string, change: PageTheme = {}): PageTheme => ({ ...ART_STYLES.find((item) => item.id === id)!.theme, ...change });

export const PROFESSIONS: Profession[] = [
  {
    id: "lap-trinh", name: "Lập trình", hint: "Dự án, công nghệ và code",
    theme: styled("ban-ve"),
    page: [["menu", "bar"], ["hero", "cover", { image: art("nha-may-code") }], ["techstack", "layers"], ["projects", "alternating"], ["experience", "draw"], ["code", "typing"], ["contact", "lines"], ["footer", "simple"]],
    more: [["screens", "tour"], ["screens", "desk"], ["skills", "grouped"], ["skills", "orbit"], ["projects", "stack"], ["code", "tabs"], ["certificates", "list"], ["social", "icons"]],
  },
  {
    id: "thiet-ke", name: "Thiết kế", hint: "Hình ảnh, bảng ý tưởng",
    theme: styled("ap-phich"),
    page: [["menu", "pill"], ["hero", "shapes"], ["projects", "masonry"], ["moodboard", "swatches"], ["casestudy", "story"], ["testimonials", "rows"], ["contact", "magnet"], ["footer", "big"]],
    more: [["screens", "long"], ["screens", "wall"], ["layers", "wide"], ["gallery", "coverflow"], ["gallery", "mosaic"], ["projects", "follow"], ["moodboard", "collage"], ["beforeafter", "slider"], ["services", "flip"]],
  },
  {
    id: "lam-game", name: "Làm game", hint: "Game đã làm, nhân vật, quá trình vẽ",
    theme: styled("rung-dem"),
    page: [["menu", "bar"], ["hero", "cover", { image: art("rung-dem") }], ["games", "feature"], ["character", "sheet"], ["process", "scrub"], ["showreel", "shots"], ["contact", "lines"], ["footer", "big"]],
    more: [["layers", "full"], ["games", "shelf"], ["games", "credits"], ["character", "turn"], ["character", "lineup"], ["gallery", "mosaic"], ["divider", "ticker"], ["projects", "follow"]],
  },
  {
    id: "hoat-hinh", name: "Hoạt hình và minh hoạ", hint: "Showreel, storyboard, tranh",
    theme: styled("hoat-hinh"),
    page: [["menu", "pill"], ["hero", "cover", { image: art("xuong-doc") }], ["showreel", "cinema"], ["storyboard", "play"], ["layers", "full"], ["gallery", "masonry", { title: "Tranh" }], ["process", "film"], ["contact", "magnet"], ["footer", "big"]],
    more: [["storyboard", "panels"], ["showreel", "shots"], ["character", "lineup"], ["process", "final"], ["gallery", "swipe"], ["gallery", "drift"], ["hero", "shapes"]],
  },
  {
    id: "bao-chi", name: "Báo chí và viết lách", hint: "Bài đã đăng, trích dẫn",
    theme: styled("tap-chi"),
    page: [["menu", "center"], ["hero", "cover", { image: art("nha-bao-cho-noi") }], ["articles", "lead"], ["route", "map"], ["interview", "portrait"], ["quote", "words"], ["experience", "table"], ["contact", "split"], ["footer", "simple"]],
    more: [["interview", "tape"], ["route", "passes"], ["articles", "ticker"], ["articles", "clippings"], ["text", "light"], ["text", "lead"], ["gallery", "framed"], ["intro", "columns"]],
  },
  {
    id: "kinh-te", name: "Kinh tế và tài chính", hint: "Số liệu, nghiên cứu",
    theme: styled("phong-tranh", { bg: "#eceef0", text: "#22272b", accent: "#1d5c4a", font: "archivo", radius: "vuong" }),
    page: [["menu", "bar"], ["hero", "cover", { image: art("kinh-te") }], ["chart", "line"], ["projects", "mosaic", { title: "Việc đã làm" }], ["chart", "heat"], ["casestudy", "cover", { image: art("so-sach-chu-tiem") }], ["experience", "split"], ["contact", "lines"], ["footer", "block"]],
    more: [["chart", "race"], ["chart", "waffle"], ["stats", "ledger"], ["metrics", "table"], ["metrics", "bars"], ["casestudy", "results"], ["skills", "list"], ["cv", "bar"]],
  },
  {
    id: "marketing", name: "Marketing", hint: "Chiến dịch và kết quả",
    theme: styled("ap-phich", { bg: "#f6f0e4", text: "#33134f", accent: "#d11f7a" }),
    page: [["menu", "pill"], ["hero", "split", { image: art("marketing") }], ["stats", "roll"], ["casestudy", "results"], ["logos", "marquee"], ["testimonials", "auto"], ["cta", "banner"], ["contact", "center"]],
    more: [["chart", "columns"], ["screens", "trio"], ["hero", "roles"], ["metrics", "grow"], ["projects", "drag"], ["services", "grid"], ["divider", "ticker"], ["video", "cards"], ["social", "roll"]],
  },
  {
    id: "nhiep-anh", name: "Nhiếp ảnh và quay phim", hint: "Ảnh lớn, video",
    theme: styled("phong-tranh", { bg: "#221d2e", text: "#f6eef0", accent: "#ffb37a", radius: "vuong" }),
    page: [["menu", "center"], ["hero", "cover", { image: art("nhiep-anh") }], ["gallery", "masonry"], ["video", "wide", { title: "Thước phim" }], ["gallery", "drift", { title: "Hậu trường" }], ["services", "list", { title: "Gói chụp" }], ["contact", "center"], ["footer", "simple"]],
    more: [["route", "map"], ["gallery", "swipe"], ["gallery", "coverflow"], ["gallery", "mosaic"], ["beforeafter", "slider"], ["video", "cards"], ["testimonials", "single"]],
  },
  {
    id: "kien-truc", name: "Kiến trúc và nội thất", hint: "Công trình, trước và sau",
    theme: styled("ban-ve", { bg: "#eef1f2", text: "#1c2b33", accent: "#b3400e" }),
    page: [["menu", "bar"], ["hero", "portrait", { image: art("nha-ong") }], ["projects", "feature", { title: "Công trình" }], ["beforeafter", "slider"], ["casestudy", "steps", { title: "Quy trình một công trình" }], ["awards", "list"], ["contact", "split"], ["footer", "columns"]],
    more: [["projects", "stack"], ["gallery", "mosaic"], ["gallery", "strip"], ["moodboard", "collage"], ["services", "columns"], ["table", "simple"]],
  },
  {
    id: "giao-vien", name: "Giáo viên", hint: "Môn dạy, phương pháp",
    theme: styled("phac-thao"),
    page: [["menu", "center"], ["hero", "cover", { image: art("lop-hoc") }], ["intro", "facts", { title: "Cách tôi dạy", items: [{ label: "Môn dạy", value: "Toán" }, { label: "Lớp", value: "6 đến 9" }] }], ["projects", "desk"], ["services", "columns", { title: "Lớp đang mở" }], ["testimonials", "notes", { title: "Phụ huynh và học sinh nói gì" }], ["faq", "accordion"], ["contact", "card"]],
    more: [["chart", "columns"], ["route", "days"], ["experience", "timeline"], ["certificates", "framed"], ["video", "split"], ["table", "striped"], ["gallery", "swipe"], ["awards", "medals"]],
  },
  {
    id: "y-te", name: "Y tế", hint: "Chuyên môn, chứng chỉ",
    theme: styled("tinh-lang"),
    page: [["menu", "bar"], ["hero", "cover", { image: art("san-benh-vien") }], ["intro", "facts", { title: "Chuyên môn", items: [{ label: "Chuyên khoa", value: "Nhi" }, { label: "Nơi làm việc", value: "Tên bệnh viện" }] }], ["experience", "timeline"], ["chart", "jars"], ["certificates", "seals"], ["faq", "pick"], ["contact", "split"]],
    more: [["route", "days"], ["education", "highlight"], ["services", "accordion"], ["stats", "row"], ["awards", "list"], ["table", "simple"], ["testimonials", "split"]],
  },
  {
    id: "luat", name: "Luật", hint: "Lĩnh vực, kinh nghiệm",
    theme: styled("tinh-lang", { bg: "#f4f5f8", text: "#1a2233", accent: "#7a5a1e" }),
    page: [["menu", "bar"], ["hero", "cover", { image: art("luat") }], ["services", "doors", { title: "Lĩnh vực tư vấn" }], ["projects", "feature"], ["experience", "split"], ["quote", "big"], ["faq", "list"], ["contact", "split"]],
    more: [["certificates", "framed"], ["awards", "years"], ["text", "aside"], ["research", "abstract"], ["casestudy", "split"], ["cta", "inline"]],
  },
  {
    id: "bep", name: "Bếp và nhà hàng", hint: "Món ăn, thực đơn",
    theme: styled("son-mai"),
    page: [["menu", "center"], ["hero", "split", { image: art("dau-bep") }], ["gallery", "swipe", { title: "Món tôi nấu" }], ["table", "simple", { title: "Thực đơn mẫu", head: "Món | Nguyên liệu chính", rows: ["Khai vị | Rau theo mùa", "Món chính | Cá biển", "Tráng miệng | Trái cây"] }], ["experience", "cards"], ["awards", "medals"], ["quote", "card"], ["contact", "center"]],
    more: [["gallery", "drift"], ["gallery", "framed"], ["services", "flip"], ["video", "wide"], ["testimonials", "wall"], ["intro", "photo"]],
  },
  {
    id: "sinh-vien", name: "Sinh viên mới ra trường", hint: "Học vấn, đồ án, kỹ năng",
    theme: styled("hoat-hinh", { bg: "#cfe6fb", text: "#14264a", accent: "#d0342a" }),
    page: [["menu", "pill"], ["hero", "cover", { image: art("sinh-vien") }], ["education", "highlight"], ["projects", "mosaic", { title: "Đồ án và dự án" }], ["skills", "pile"], ["certificates", "grid"], ["cv", "button"], ["contact", "magnet"]],
    more: [["screens", "tour"], ["route", "map"], ["skills", "marquee"], ["experience", "cards"], ["awards", "medals"], ["services", "grid"], ["projects", "spotlight"], ["social", "buttons"]],
  },
  {
    id: "am-nhac", name: "Âm nhạc và biểu diễn", hint: "Đĩa nhạc, lịch diễn",
    theme: styled("ap-phich", { bg: "#f7ecd2", text: "#14213d", accent: "#dc3a24" }),
    page: [["menu", "pill"], ["hero", "split", { image: art("san-khau") }], ["divider", "ticker", { title: "Nhạc sống mỗi tối thứ Sáu" }], ["projects", "stack", { title: "Đĩa đã phát hành" }], ["table", "simple", { title: "Lịch diễn", head: "Ngày | Nơi diễn | Thành phố", rows: ["01.01 | Tên sân khấu | Thành phố"] }], ["video", "wide"], ["social", "roll"], ["contact", "magnet"]],
    more: [["interview", "tape"], ["gallery", "swipe"], ["quote", "words"], ["video", "cards"], ["awards", "years"], ["gallery", "drift"], ["experience", "accordion"]],
  },
  {
    id: "nghien-cuu", name: "Nghiên cứu khoa học", hint: "Công bố, dự án, giảng dạy",
    theme: styled("tinh-lang", { bg: "#e8f5f6", text: "#10343d", accent: "#0a6b7c" }),
    page: [["menu", "bar"], ["hero", "cover", { image: art("phong-lab-bien") }], ["research", "abstract", { title: "Công bố" }], ["projects", "spotlight"], ["metrics", "grow"], ["experience", "timeline"], ["education", "highlight"], ["contact", "lines"]],
    more: [["chart", "line"], ["research", "cards"], ["articles", "list"], ["awards", "list"], ["table", "striped"], ["text", "aside"], ["cv", "bar"]],
  },
  {
    id: "ky-su", name: "Kỹ sư cơ khí và chế tạo", hint: "Máy đã làm, bản vẽ, tay nghề",
    theme: styled("ban-ve", { bg: "#10305c", text: "#edf3fb", accent: "#ffa94d" }),
    page: [["menu", "bar"], ["hero", "cover", { image: art("tiem-xe") }], ["projects", "feature", { title: "Máy đã làm" }], ["beforeafter", "slider"], ["skills", "bars"], ["experience", "draw"], ["certificates", "framed"], ["contact", "split"]],
    more: [["casestudy", "results"], ["process", "scrub"], ["stats", "ledger"], ["table", "simple"], ["projects", "rows"], ["video", "split"]],
  },
  {
    id: "thu-cong", name: "Nghề thủ công", hint: "Tác phẩm, quy trình, đặt làm",
    theme: styled("son-mai", { bg: "#170b09", text: "#f7e6c4", accent: "#e3a944" }),
    page: [["menu", "center"], ["hero", "cover", { image: art("xuong-gom") }], ["quote", "words"], ["gallery", "framed"], ["process", "film", { title: "Quy trình" }], ["experience", "split"], ["services", "columns", { title: "Đặt làm riêng" }], ["contact", "center"]],
    more: [["gallery", "coverflow"], ["process", "scrub"], ["projects", "alternating"], ["testimonials", "single"], ["video", "wide"], ["faq", "accordion"]],
  },
  {
    id: "thoi-trang", name: "Thời trang", hint: "Bộ sưu tập, đặt may",
    theme: styled("ap-phich", { bg: "#fbeedd", text: "#0f3d2e", accent: "#c9156a" }),
    page: [["menu", "pill"], ["hero", "split", { image: art("xuong-vai") }], ["gallery", "masonry", { title: "Bộ sưu tập" }], ["moodboard", "collage"], ["process", "film", { title: "Quy trình" }], ["services", "accordion", { title: "Đặt may" }], ["contact", "split"], ["footer", "big"]],
    more: [["gallery", "swipe"], ["projects", "follow"], ["moodboard", "swatches"], ["gallery", "drift"], ["logos", "marquee"], ["testimonials", "rows"]],
  },
  {
    id: "du-lich", name: "Du lịch và hướng dẫn", hint: "Chuyến đi, lịch trình, đặt chỗ",
    theme: styled("tap-chi", { bg: "#f8f2e4", text: "#1d3431", accent: "#a4551c" }),
    page: [["menu", "bar"], ["hero", "cover", { image: art("deo-may") }], ["intro", "photo"], ["projects", "stories", { title: "Các chuyến đi" }], ["services", "tabs", { title: "Đặt chỗ" }], ["testimonials", "notes"], ["faq", "accordion"], ["contact", "postcard"]],
    more: [["route", "map"], ["route", "passes"], ["gallery", "swipe"], ["process", "stairs"], ["gallery", "film"], ["table", "departures"], ["social", "tiles"], ["layers", "wide"]],
  },
  {
    id: "the-thao", name: "Thể thao và huấn luyện", hint: "Lớp tập, thành tích, lịch dạy",
    theme: styled("ap-phich", { bg: "#f6ecd6", text: "#101a3d", accent: "#c94a08" }),
    page: [["menu", "pill"], ["hero", "cover", { image: art("duong-chay") }], ["stats", "flap"], ["services", "bento", { title: "Lớp tập" }], ["table", "cards", { title: "Lịch tuần", head: "Buổi | Giờ | Nơi tập", rows: ["Thứ Hai | 5:30 | Tên sân tập"] }], ["awards", "podium"], ["testimonials", "shuffle"], ["contact", "magnet"]],
    more: [["metrics", "scoreboard"], ["experience", "years"], ["certificates", "clipboard"], ["video", "wide"], ["gallery", "slow"], ["cta", "ticker"]],
  },
  {
    id: "nong-nghiep", name: "Nông nghiệp và làm vườn", hint: "Vườn, nông sản, mùa vụ",
    theme: styled("hoat-hinh", { bg: "#fff3cf", text: "#1f3a22", accent: "#b8470b" }),
    page: [["menu", "pill"], ["hero", "cover", { image: art("vuon-cam") }], ["intro", "photo"], ["projects", "grid", { title: "Trong vườn có gì" }], ["process", "stairs", { title: "Một mùa" }], ["services", "menu", { title: "Đặt nông sản" }], ["testimonials", "notes"], ["contact", "split"]],
    more: [["chart", "heat"], ["stats", "sentence"], ["gallery", "columns"], ["metrics", "rings"], ["table", "menu"], ["faq", "notes"], ["layers", "full"]],
  },
  {
    id: "lam-dep", name: "Làm đẹp và chăm sóc", hint: "Tác phẩm, bảng giá, đặt lịch",
    theme: styled("tap-chi", { bg: "#f7ebe3", text: "#3a2722", accent: "#9a4a4f" }),
    page: [["menu", "center"], ["hero", "cover", { image: art("tiem-toc") }], ["gallery", "arches", { title: "Đã làm gần đây" }], ["services", "menu", { title: "Bảng giá" }], ["beforeafter", "slider"], ["testimonials", "single"], ["faq", "accordion"], ["contact", "center"]],
    more: [["moodboard", "cards"], ["gallery", "salon"], ["certificates", "framed"], ["process", "slices"], ["social", "icons"], ["services", "fan"]],
  },
  {
    id: "thu-y", name: "Thú y và chăm thú cưng", hint: "Dịch vụ, ca đã chữa, giờ mở cửa",
    theme: styled("rung-dem", { bg: "#0b2422", text: "#f2efdc", accent: "#f0b550" }),
    page: [["menu", "bar"], ["hero", "cover", { image: art("phong-kham-rung") }], ["services", "tabs", { title: "Khám và chăm sóc" }], ["projects", "stack", { title: "Bệnh nhân đã khoẻ" }], ["table", "lit", { title: "Giờ mở cửa", head: "Ngày | Giờ", rows: ["Thứ Hai tới thứ Sáu | 8:00 - 19:00"] }], ["certificates", "grid"], ["faq", "accordion"], ["contact", "card"]],
    more: [["gallery", "honeycomb"], ["testimonials", "texting"], ["stats", "bubbles"], ["experience", "timeline"], ["process", "film"], ["quote", "speech"]],
  },
  {
    id: "su-kien", name: "Tổ chức sự kiện", hint: "Tiệc, lễ hội, quy trình",
    theme: styled("phong-tranh", { bg: "#fffaf1", text: "#3b2c22", accent: "#a5522f" }),
    page: [["menu", "center"], ["hero", "cover", { image: art("tiec-vuon") }], ["intro", "bigfirst"], ["projects", "mosaic", { title: "Những ngày vui" }], ["process", "slices", { title: "Từ ý tưởng tới ngày hội" }], ["services", "columns", { title: "Các gói" }], ["testimonials", "single"], ["contact", "envelope"]],
    more: [["gallery", "slow"], ["stats", "tickets"], ["cta", "envelope"], ["logos", "marquee"], ["moodboard", "pins"], ["divider", "beads"]],
  },
];

export const profession = (id?: string) => PROFESSIONS.find((item) => item.id === id);

/** Mẫu hợp với nghề, xếp theo thứ tự nên dùng */
export const suggestedFor = (item: Profession): { type: string; variant: string }[] =>
  [...item.page, ...item.more].map(([type, variant]) => ({ type, variant }));

export function newBlock(type: string, variant?: string, props: BlockProps = {}): Block {
  const definition = blockType(type);
  if (!definition) throw new Error(`Không có loại khối "${type}"`);
  return {
    id: uid(),
    type,
    variant: variant ?? definition.variants[0].id,
    props: { ...structuredClone(definition.defaults), ...structuredClone(props) },
  };
}

/** Ảnh bìa mới thêm có sẵn tranh của nghề, để không hiện ra một mảng trống */
export const firstProps = (type: string, professionId?: string): BlockProps => {
  if (type !== "hero") return {};
  const image = profession(professionId)?.page.find(([name]) => name === "hero")?.[2]?.image;
  return { image: image || art("xuong-doc") };
};

export const starterBlocks = (item: Profession): Block[] =>
  item.page.map(([type, variant, props]) => newBlock(type, variant, props));

export const majorToProfession: Record<string, string> = {
  it: "lap-trinh",
  designer: "thiet-ke",
  journalist: "bao-chi",
  economics: "kinh-te",
};
