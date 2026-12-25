import type { ThemeTemplate } from "@/types";
import { templateDoc } from "@/utils/blockTemplate";
import { PROFESSIONS, newBlock, profession, starterBlocks } from "./professions";
import { SAMPLE_DATA } from "./sample";
import { ART_STYLES } from "./styles";
import type { BlockProps, PageDoc, PortfolioData } from "./types";
import { uid } from "./utils";

export interface PageTemplate {
  id: string;
  name: string;
  hint: string;
  profession?: string;
  price: number;
  doc: PageDoc;
  /** Bản xem thử có tranh và nội dung ví dụ. Khi dùng mẫu thì lấy doc, để không ai lỡ xuất bản tác phẩm bịa */
  demo: PageDoc;
  /** Dữ liệu ví dụ để xem mẫu */
  data: PortfolioData;
}

const BIOS: Record<string, string> = {
  "lap-trinh": "Tôi xây các ứng dụng web chạy nhanh và dễ dùng cho đội nhỏ.",
  "thiet-ke": "Tôi làm nhận diện và áp phích cho các quán, tiệm sách và nhóm kịch.",
  "lam-game": "Tôi vẽ nhân vật và dựng thế giới cho những trò chơi kể chuyện.",
  "hoat-hinh": "Tôi vẽ phim ngắn và tranh minh hoạ, thích nhất là cảnh có gió.",
  "bao-chi": "Tôi viết về những người sống cạnh sông và nghề của họ.",
  "kinh-te": "Tôi đọc số liệu bán hàng và biến chúng thành quyết định rõ ràng.",
  "marketing": "Tôi kể chuyện cho thương hiệu nhỏ và đo xem câu chuyện nào có người nghe.",
  "nhiep-anh": "Tôi chụp chân dung và phóng sự cưới bằng ánh sáng có sẵn.",
  "kien-truc": "Tôi thiết kế nhà phố nhỏ có nắng, có gió và có cây.",
  "giao-vien": "Tôi dạy toán cấp hai bằng trò chơi và những bài toán gần gũi.",
  "y-te": "Tôi chăm sóc người bệnh lớn tuổi và hướng dẫn gia đình cùng chăm.",
  "luat": "Tôi tư vấn hợp đồng và tranh chấp cho doanh nghiệp nhỏ.",
  "bep": "Tôi nấu món Việt theo mùa, từ nguyên liệu của các vườn gần thành phố.",
  "sinh-vien": "Tôi vừa ra trường, thích học nhanh và làm việc cùng đội nhỏ.",
};
const sampleFor = (title: string, job = ""): PortfolioData => ({ ...SAMPLE_DATA, owner: { ...SAMPLE_DATA.owner, title, bio: BIOS[job] ?? SAMPLE_DATA.owner.bio } });

const art = (name: string) => `/art/${name}.webp`;
const pic = (name: string, label: string, body = "") => ({ image: art(name), name: label, body });
const DRAWN = ["rung-dem", "xuong-doc", "pixel-giao-hang", "son-mai", "so-phac-thao", "ap-phich-but-chi"].map(art);
const SHOWN: Record<string, BlockProps> = {
  games: { items: [
    { name: "Người gác rừng", image: art("rung-dem"), role: "Vẽ bối cảnh và nhân vật chính", platform: "PC", year: "2026", url: "" },
    { name: "Giao hàng mái nhà", image: art("pixel-giao-hang"), role: "Pixel art, thiết kế màn chơi", platform: "Điện thoại", year: "2025", url: "" },
    { name: "Xuống dốc", image: art("xuong-doc"), role: "Hoạt cảnh mở đầu", platform: "Web", year: "2024", url: "" },
  ] },
  character: { title: "Người gác rừng", role: "Nhân vật chính", body: "Giữ đèn cho khu rừng khỏi tắt. Áo lá che gần hết người, chỉ chiếc đèn là luôn sáng.", items: [pic("nguoi-gac-rung", "Bản thiết kế"), pic("rung-dem", "Trong cảnh"), pic("so-phac-thao", "Ký hoạ")] },
  process: { items: [pic("so-phac-thao", "Phác thảo", "Đi chợ ký hoạ để lấy dáng người."), pic("nguoi-gac-rung", "Thiết kế", "Chốt trang phục và bảng màu."), pic("rung-dem", "Hoàn thiện", "Đặt nhân vật vào ánh sáng thật của cảnh.")] },
  showreel: { role: "Diễn hoạt và vẽ bối cảnh cho mọi cảnh trong reel.", items: [{ time: "0:00", name: "Xuống dốc", work: "Diễn hoạt, vẽ nền" }, { time: "0:18", name: "Người gác rừng", work: "Thiết kế nhân vật" }, { time: "0:41", name: "Giao hàng mái nhà", work: "Hoạt hình pixel" }] },
  storyboard: { items: [{ image: art("xuong-doc"), body: "Cô bé lao xuống dốc sau cơn mưa." }, { image: art("so-phac-thao"), body: "Người bán hàng ngoái lại nhìn theo." }, { image: art("son-mai"), body: "Đôi hạc bay qua, cả phố ngẩng lên." }] },
  gallery: { images: DRAWN },
  moodboard: { images: DRAWN.slice(0, 5) },
  casestudy: { title: "Tiệm sách Mở", image: art("ap-phich-but-chi"), problem: "Tiệm nằm trong ngõ, người đi ngoài phố không biết có tiệm.", solution: "Một bộ áp phích chỉ dùng ba màu, dán ở mỗi góc rẽ để dẫn vào ngõ.", result: "Khách lạ bắt đầu tự tìm được đường vào tiệm." },
  layers: { title: "Chiều phố Hội, ghép từ chín lớp." },
  beforeafter: { before: art("so-phac-thao"), after: art("xuong-doc") },
  testimonials: { items: [{ quote: "Làm việc rõ ràng, có gì vướng là nói ngay.", name: "Hoài An", role: "Chủ tiệm sách" }, { quote: "Bản đầu tiên đã đúng thứ chúng tôi cần.", name: "Quốc Bảo", role: "Trưởng nhóm" }, { quote: "Hỏi kỹ trước khi làm nên ít phải sửa.", name: "Thuỳ Dung", role: "Khách hàng" }] },
  services: { items: [{ name: "Tư vấn ban đầu", body: "Nghe nhu cầu và gợi ý hướng làm.", price: "" }, { name: "Làm trọn gói", body: "Từ ý tưởng tới bản giao cuối cùng.", price: "" }, { name: "Đồng hành", body: "Hỗ trợ đều đặn sau khi xong việc.", price: "" }] },
  awards: { items: [{ name: "Tác phẩm được yêu thích", by: "Hội trẻ địa phương", year: "2025" }, { name: "Giải nhì cuộc thi tay nghề", by: "Trường nghề", year: "2023" }] },
  education: { items: [{ name: "Đại học Sông Xanh", degree: "Tốt nghiệp loại giỏi", time: "2020 đến 2024", body: "Đồ án cuối khoá làm cùng ba bạn." }, { name: "Khoá học buổi tối", degree: "Chứng nhận hoàn thành", time: "2023", body: "" }] },
  quote: { quote: "Làm chậm một chút để người đọc hiểu nhanh hơn.", name: "" },
};
const NO_ART_COVER: Record<string, string> = { "nhiep-anh": "xuong-doc", "kinh-te": "nha-ong", "giao-vien": "pho-hoi-an", luat: "nha-bao-cho-noi", "sinh-vien": "so-phac-thao" };
const demoOf = (doc: PageDoc): PageDoc => ({ ...doc, blocks: doc.blocks.map((block) => {
  const cover = NO_ART_COVER[doc.theme.profession ?? ""];
  const props = { ...block.props, ...SHOWN[block.type] };
  if (block.type === "hero" && !props.image && cover) props.image = art(cover);
  return { ...block, props };
}) });

/** Mẫu thứ hai của từng nghề: [phong cách, kiểu ảnh bìa, tranh] */
const SECOND_LOOK: Record<string, [style: string, hero: string, image?: string]> = {
  "lap-trinh": ["pixel", "cover", "pixel-giao-hang"], "thiet-ke": ["phong-tranh", "split", "ap-phich-but-chi"], "lam-game": ["pixel", "cover", "pixel-giao-hang"],
  "hoat-hinh": ["phac-thao", "split", "so-phac-thao"], "bao-chi": ["ap-phich", "rise"], "kinh-te": ["tap-chi", "left"], marketing: ["hoat-hinh", "shapes"],
  "nhiep-anh": ["rung-dem", "cover", "rung-dem"], "kien-truc": ["ap-phich", "split", "nha-ong"],
};
const lookName = (theme: PageDoc["theme"]) => ART_STYLES.find((style) => style.id === theme.style)?.name ?? "";

const first: Omit<PageTemplate, "demo">[] = PROFESSIONS.map((item) => ({
  id: item.id,
  name: item.name,
  hint: item.hint,
  profession: item.id,
  price: 0,
  doc: { version: 1, mode: "guided", theme: { ...item.theme, profession: item.id }, blocks: starterBlocks(item) },
  data: sampleFor(item.name, item.id),
}));

/** Mẫu thứ hai ghép từ các khối gợi ý của nghề, đổi hẳn phong cách */
const second: Omit<PageTemplate, "demo">[] = PROFESSIONS.flatMap((item) => {
  const [look, hero, image] = SECOND_LOOK[item.id] ?? [];
  const style = ART_STYLES.find((one) => one.id === look);
  if (!style) return [];
  // Mỗi loại khối chỉ lấy một lần, khối gợi ý đứng trước để khác mẫu đầu
  const middle = [...item.more, ...item.page].filter(([type], index, all) =>
    !["hero", "menu", "footer", "contact", "divider"].includes(type) && all.findIndex(([other]) => other === type) === index).slice(0, 5);
  const blocks = [newBlock("menu", "bar"), newBlock("hero", hero, image ? { image: art(image) } : {}), ...middle.map(([type, variant, props]) => newBlock(type, variant, props)), newBlock("contact", "split"), newBlock("footer", "columns")];
  return [{ id: `${item.id}-${style.id}`, name: `${item.name} 2`, hint: `Phong cách ${style.name.toLowerCase()}`, profession: item.id, price: 0, doc: { version: 1 as const, mode: "guided" as const, theme: { ...style.theme, profession: item.id }, blocks }, data: sampleFor(item.name, item.id) }];
});

/** Mẫu miễn phí đi kèm app */
export const BUILT_IN: PageTemplate[] = [...first, ...second].map((item) => ({ ...item, demo: demoOf(item.doc) }));
export const styleOf = (item: PageTemplate) => lookName(item.doc.theme);

/** Mỗi lần dùng mẫu phải có id khối mới, nếu không hai trang sẽ trùng id */
export const docFrom = (item: PageTemplate): PageDoc => structuredClone({ ...item.doc, blocks: item.doc.blocks.map((block) => ({ ...block, id: uid() })) });

/** Mẫu admin tạo trên server. Theme kiểu cũ không có khối nào nên không mở được trong trình ghép */
export function fromServer(item: ThemeTemplate): PageTemplate | null {
  const doc = templateDoc<PageDoc>(item);
  if (!doc) return null;
  const job = profession(doc.theme?.profession);
  const page = { ...doc, theme: doc.theme ?? {} };
  return { id: item.id, name: item.name, hint: item.description ?? "", profession: job?.id, price: Number(item.price) || 0, doc: page, demo: page, data: sampleFor(job?.name ?? SAMPLE_DATA.owner.title ?? "", job?.id) };
}

// Admin nhận cả mẫu đang ẩn, nhưng kho thì chỉ bày mẫu đang hiện
export const allTemplates = (server: ThemeTemplate[] = []): PageTemplate[] => [...BUILT_IN, ...server.filter((item) => item.is_active !== false).flatMap((item) => fromServer(item) ?? [])];
