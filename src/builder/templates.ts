import { FOCUS_SHOWCASE } from "./showcase-focus";
import { REDO_SHOWCASE } from "./showcase-redo";
import type { ThemeTemplate } from "@/types";
import { templateDoc } from "@/utils/blockTemplate";
import { PROFESSIONS, newBlock, profession, starterBlocks } from "./professions";
import { SAMPLE_DATA } from "./sample";
import { SHOWCASE, type Showcase } from "./showcase";
import { MORE_SHOWCASE } from "./showcase-more";
import { THIRD_SHOWCASE } from "./showcase-third";
import { FOURTH_SHOWCASE } from "./showcase-fourth";
import { FIFTH_SHOWCASE } from "./showcase-fifth";
import { ART_STYLES } from "./styles";
import type { BlockProps, Item, PageDoc, PortfolioData } from "./types";
import { uid } from "./utils";
import { translateAll, type Locale, type Translate } from "@/i18n/core";

export interface PageTemplate {
  id: string;
  name: string;
  hint: string;
  /** Mẫu thứ hai của một nghề: tên ghép từ nghề và phong cách nên phải dịch từng phần */
  look?: { job: string; style: string };
  profession?: string;
  price: number;
  doc: PageDoc;
  /** Bản xem thử có tranh và nội dung ví dụ. Khi dùng mẫu thì lấy doc, để không ai lỡ xuất bản tác phẩm bịa */
  demo: PageDoc;
  /** Dữ liệu ví dụ để xem mẫu */
  data: PortfolioData;
  /** Bản dịch đi kèm mẫu, không nằm trong từ điển chung */
  words?: Record<string, { en: string; zh: string }>;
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
/** Dự án ví dụ theo nghề: [tên, mô tả, tranh] */
const WORKS: Record<string, [title: string, description: string, picture: string][]> = {
  "thiet-ke": [["Tiệm sách Mở", "Bộ nhận diện ba màu cho một tiệm sách trong ngõ.", "tiem-sach-mo"], ["Lịch Tết sơn mài", "Mười hai tháng, mười hai cảnh quê.", "lich-son-mai"], ["Chợ hoa cuối năm", "Áp phích cho phiên chợ của khu phố.", "marketing"]],
  "lam-game": [["Người gác rừng", "Game phiêu lưu, vẽ bối cảnh và nhân vật chính.", "rung-dem"], ["Giao hàng mái nhà", "Pixel art và thiết kế màn chơi.", "pixel-giao-hang"], ["Hành tinh san hô", "Thiết kế thế giới và phương tiện.", "hanh-tinh"]],
  "hoat-hinh": [["Xuống dốc", "Phim ngắn, diễn hoạt và vẽ nền.", "xuong-doc"], ["Chiều phố Hội", "Cảnh nền ghép từ nhiều lớp.", "pho-hoi-an"], ["Đôi hạc", "Hoạt cảnh theo lối tranh sơn mài.", "son-mai"]],
  "bao-chi": [["Người ở lại trên sông", "Loạt phóng sự ảnh về chợ nổi.", "nha-bao-cho-noi"], ["Hàng rong", "Ký hoạ và lời kể của người bán.", "so-phac-thao"], ["Phố cũ", "Chuyện những căn nhà trăm tuổi.", "pho-hoi-an"]],
  "kinh-te": [["Bảng theo dõi dòng tiền", "Gộp số liệu ba cửa hàng về một chỗ.", "kinh-te"], ["Khảo sát giá thuê", "So giá mặt bằng theo từng tuyến phố.", "day-nha-pho"], ["Sổ tay cho chủ tiệm", "Hướng dẫn đọc báo cáo trong mười phút.", "so-sach-chu-tiem"]],
  "marketing": [["Mùa hoa tháng Chạp", "Chiến dịch mở bán cho một vườn hoa.", "marketing"], ["Tuần lễ sách", "Áp phích và nội dung mạng xã hội.", "ap-phich-but-chi"], ["Phố đi bộ", "Sự kiện cuối tuần cho các hàng quán.", "pho-di-bo"]],
  "nhiep-anh": [["Đầu nguồn", "Bộ ảnh phong cảnh vùng cao.", "nhiep-anh"], ["Sau cơn mưa", "Phim ngắn về một thị trấn dốc.", "sau-con-mua"], ["Trên sông", "Chân dung người đi chợ sớm.", "nguoi-tren-song"]],
  "kien-truc": [["Nhà ống có vườn", "Giếng trời và cây xanh suốt ba tầng.", "nha-ong"], ["Sân bệnh viện", "Khoảng xanh cho người chờ khám.", "san-benh-vien"], ["Nhà phố cổ", "Sửa lại mặt tiền, giữ mái ngói cũ.", "nha-pho-co"]],
  "giao-vien": [["Sách dựng hình", "Cả lớp cùng làm một cuốn sách biết đứng lên.", "lop-hoc"], ["Vẽ để nhớ", "Học từ vựng qua ký hoạ.", "so-phac-thao"], ["Câu lạc bộ đọc sách", "Mỗi tuần một cuốn, đọc cùng nhau.", "cau-lac-bo-doc-sach"]],
  "y-te": [["Góc vườn trị liệu", "Giờ đi dạo cho người bệnh lớn tuổi.", "san-benh-vien"], ["Sổ tay chăm sóc tại nhà", "Viết cho người thân, dễ hiểu và có hình.", "so-phac-thao"], ["Khám lưu động", "Những chuyến đi về vùng sông nước.", "kham-luu-dong"]],
  "luat": [["Sổ tay thuê nhà", "Giải thích hợp đồng bằng lời thường.", "luat"], ["Tư vấn cho hộ kinh doanh", "Buổi hỏi đáp mỗi tháng.", "pho-hoi-an"], ["Quyền của người giao hàng", "Tài liệu ngắn cho lao động tự do.", "giao-hang-dem-mua"]],
  "bep": [["Thực đơn mùa mưa", "Tám món ấm bụng cho quán nhỏ.", "dau-bep"], ["Xe hàng đầu ngõ", "Món ăn sáng bán từ chiếc xe cũ.", "xe-hang-dau-ngo"], ["Trái cây miền Tây", "Món tráng miệng theo mùa.", "trai-cay-mien-tay"]],
  "sinh-vien": [["Đồ án tốt nghiệp", "Làm cùng ba bạn trong một học kỳ.", "sinh-vien"], ["Áp phích câu lạc bộ", "Bộ áp phích cho ngày hội trường.", "ap-phich-but-chi"], ["Mùa hè tình nguyện", "Ghi lại một tháng ở vùng cao.", "mua-he-tinh-nguyen"]],
};
/** Hồ sơ ví dụ gốc là của lập trình viên, nghề khác thì đổi sang nội dung dùng chung */
const GENERAL: Partial<PortfolioData> = {
  skills: ["Lên kế hoạch", "Làm việc nhóm", "Trình bày ý tưởng", "Viết rõ ràng", "Tiếng Anh", "Quản lý thời gian"].map((name, index) => ({ ...SAMPLE_DATA.skills[index], name, category: index < 3 ? "Công việc" : "Kỹ năng chung" })),
  experiences: SAMPLE_DATA.experiences.map((item, index) => ({ ...item, ...[
    { position: "Phụ trách chính", description: "Nhận việc từ khâu ý tưởng tới lúc bàn giao." },
    { position: "Thành viên nhóm", description: "Làm cùng khách hàng nhỏ và các cửa hàng trong phố." },
    { position: "Thực tập sinh", description: "Học nghề, hỗ trợ các anh chị đi trước." },
  ][index] })),
  certificates: SAMPLE_DATA.certificates.map((item, index) => index ? item : { ...item, name: "Chứng chỉ nghề nghiệp" }),
};
/** Mỗi mẫu một người, để kho mẫu không toàn một cái tên: [mẫu chính, mẫu thứ hai] */
const PEOPLE: Record<string, [string, string]> = {
  "lap-trinh": ["Trần Minh Khuê", "Đỗ Gia Huy"], "thiet-ke": ["Ngô Bảo Trân", "Lâm Tú Anh"], "lam-game": ["Vương Đình Khôi", "Tô Nhật Minh"],
  "hoat-hinh": ["Phan Hoài An", "Cao Thuỳ Dương"], "bao-chi": ["Lý Thanh Hằng", "Đoàn Quốc Việt"], "kinh-te": ["Hồ Mỹ Uyên", "Mạc Trung Hiếu"],
  marketing: ["Trịnh Khánh Vân", "Dương Hải Yến"], "nhiep-anh": ["Lê Hoàng Phúc", "Bạch Minh Sơn"], "kien-truc": ["Nguyễn Thuỳ Chi", "Kiều Đức Anh"],
  "giao-vien": ["Đặng Thu Hương", ""], "y-te": ["Bùi Minh Tâm", ""], luat: ["Hoàng Gia Bách", ""], bep: ["Tạ Văn Phú", ""], "sinh-vien": ["Vũ Ngọc Ánh", ""],
};
const mailOf = (name: string) => `${name.normalize("NFD").replace(/[\u0300-\u036f\s]/g, "").replace(/[đĐ]/g, "d").toLowerCase()}@example.com`;

const sampleFor = (title: string, job = "", name = PEOPLE[job]?.[0] ?? SAMPLE_DATA.owner.username): PortfolioData => ({
  ...SAMPLE_DATA,
  ...(job && job !== "lap-trinh" ? GENERAL : {}),
  owner: { ...SAMPLE_DATA.owner, username: name, email: mailOf(name), title, bio: BIOS[job] ?? SAMPLE_DATA.owner.bio },
  projects: WORKS[job]?.map(([name, description, picture], index) => ({ ...SAMPLE_DATA.projects[index], title: name, description, thumbnail: `/art/${picture}.webp`, tech: [], github_url_fe: null })) ?? SAMPLE_DATA.projects,
});

const art = (name: string) => `/art/${name}.webp`;
const pic = (name: string, label: string, body = "") => ({ image: art(name), name: label, body });
const DRAWN = ["rua-dam-lay", "xuong-doc", "pixel-giao-hang", "son-mai", "hanh-tinh", "ap-phich-but-chi"].map(art);
const shot = (name: string) => `/art/man-hinh/${name}.webp`;
const SHOWN: Record<string, BlockProps> = {
  chart: { title: "Ba quán, sáu tháng", body: "Quán đầu ngõ đi lên từ khi đổi giờ mở cửa. Hai quán còn lại chưa đổi.", labels: "Th1, Th2, Th3, Th4, Th5, Th6", unit: "%", source: "Số liệu ví dụ", items: [{ name: "Quán đầu ngõ", values: "18, 24, 29, 41, 52, 68" }, { name: "Quán bến sông", values: "34, 31, 36, 33, 38, 42" }, { name: "Quán góc chợ", values: "12, 15, 21, 20, 26, 29" }] },
  screens: { title: "Giao hàng đêm mưa", body: "App cho người giao hàng, đọc được bằng một cái liếc khi đang dừng đèn đỏ.", items: [{ image: shot("giao-1"), name: "Đường đi", body: "Chỉ hiện khúc rẽ kế tiếp." }, { image: shot("giao-2"), name: "Đơn mới", body: "Nhìn món là biết túi nặng hay nhẹ." }, { image: shot("giao-3"), name: "Tiền hôm nay", body: "Một con số lớn ở ngay trên cùng." }, { image: shot("giao-4"), name: "Báo mưa", body: "Nhắc giờ tạnh để đi tiếp." }] },
  route: { title: "Ba ngày dọc con sông", body: "Đi bằng thuyền, ngủ nhờ nhà người quen.", items: [{ name: "Chợ nổi", time: "Ngày 1, 5 giờ sáng", body: "Ghe dưa hấu tới trước, ghe cà phê tới sau.", image: art("cho-noi") }, { name: "Xóm vườn cam", time: "Ngày 2, buổi trưa", body: "Ăn cơm cùng nhà chú Bảy rồi đi hái cam.", image: art("vuon-cam") }, { name: "Bến cuối", time: "Ngày 3, chiều muộn", body: "Người lái đò kể chuyện mùa nước lớn.", image: art("nguoi-tren-song") }] },
  interview: { title: "Bà Tư bán hàng trên sông", name: "Bà Tư", role: "Bán hàng trên chợ nổi bốn mươi năm", image: art("nguoi-tren-song"), items: [{ q: "Sao bà chưa lên bờ?", a: "Trên bờ ngủ không quen. Không nghe tiếng nước vỗ thì tôi thức tới sáng." }, { q: "Ngày nào bán được nhất?", a: "Ngày mưa. Khách ít mà ai cũng mua nhiều, vì họ thương người ngồi mưa." }, { q: "Bà muốn kể gì cho người trẻ?", a: "Cứ đi chậm. Con nước nào rồi cũng quay lại." }] },
  games: { items: [
    { name: "Người gác rừng", image: art("rung-dem"), role: "Vẽ bối cảnh và nhân vật chính", platform: "PC", year: "2026", url: "" },
    { name: "Giao hàng mái nhà", image: art("pixel-giao-hang"), role: "Pixel art, thiết kế màn chơi", platform: "Điện thoại", year: "2025", url: "" },
    { name: "Hành tinh san hô", image: art("hanh-tinh"), role: "Thiết kế thế giới", platform: "PC", year: "2024", url: "" },
    { name: "Rùa đầm lầy", image: art("rua-dam-lay"), role: "Vẽ trùm và bối cảnh", platform: "PC", year: "2024", url: "" },
  ] },
  character: { title: "Người gác rừng", role: "Nhân vật chính", body: "Giữ đèn cho khu rừng khỏi tắt. Áo lá che gần hết người, chỉ chiếc đèn là luôn sáng.", items: [pic("nguoi-gac-rung", "Bản thiết kế"), pic("rung-dem", "Trong cảnh"), pic("so-phac-thao", "Ký hoạ")] },
  process: { items: [pic("so-phac-thao", "Phác thảo", "Đi chợ ký hoạ để lấy dáng người."), pic("nguoi-gac-rung", "Thiết kế", "Chốt trang phục và bảng màu."), pic("rung-dem", "Hoàn thiện", "Đặt nhân vật vào ánh sáng thật của cảnh.")] },
  showreel: { role: "Diễn hoạt và vẽ bối cảnh cho mọi cảnh trong reel.", items: [{ time: "0:00", name: "Xuống dốc", work: "Diễn hoạt, vẽ nền" }, { time: "0:18", name: "Người gác rừng", work: "Thiết kế nhân vật" }, { time: "0:41", name: "Giao hàng mái nhà", work: "Hoạt hình pixel" }] },
  storyboard: { items: [{ image: art("xuong-doc"), body: "Cô bé lao xuống dốc sau cơn mưa." }, { image: art("so-phac-thao"), body: "Người bán hàng ngoái lại nhìn theo." }, { image: art("son-mai"), body: "Đôi hạc bay qua, cả phố ngẩng lên." }] },
  gallery: { images: DRAWN },
  moodboard: { images: DRAWN.slice(0, 5) },
  casestudy: { title: "Tiệm sách Mở", image: art("ap-phich-but-chi"), problem: "Tiệm nằm trong ngõ, người đi ngoài phố không biết có tiệm.", solution: "Một bộ áp phích chỉ dùng ba màu, dán ở mỗi góc rẽ để dẫn vào ngõ.", result: "Khách lạ bắt đầu tự tìm được đường vào tiệm." },
  layers: { title: "Chiều phố Hội, ghép từ chín lớp.", items: [{ image: art("pho-hoi-an"), idle: "" }] },
  beforeafter: { before: art("so-phac-thao"), after: art("xuong-doc") },
  testimonials: { items: [{ quote: "Làm việc rõ ràng, có gì vướng là nói ngay.", name: "Hoài An", role: "Chủ tiệm sách" }, { quote: "Bản đầu tiên đã đúng thứ chúng tôi cần.", name: "Quốc Bảo", role: "Trưởng nhóm" }, { quote: "Hỏi kỹ trước khi làm nên ít phải sửa.", name: "Thuỳ Dung", role: "Khách hàng" }] },
  services: { items: [{ name: "Tư vấn ban đầu", body: "Nghe nhu cầu và gợi ý hướng làm.", price: "" }, { name: "Làm trọn gói", body: "Từ ý tưởng tới bản giao cuối cùng.", price: "" }, { name: "Đồng hành", body: "Hỗ trợ đều đặn sau khi xong việc.", price: "" }] },
  awards: { items: [{ name: "Tác phẩm được yêu thích", by: "Hội trẻ địa phương", year: "2025" }, { name: "Giải nhì cuộc thi tay nghề", by: "Trường nghề", year: "2023" }] },
  education: { items: [{ name: "Đại học Sông Xanh", degree: "Tốt nghiệp loại giỏi", time: "2020 đến 2024", body: "Đồ án cuối khoá làm cùng ba bạn." }, { name: "Khoá học buổi tối", degree: "Chứng nhận hoàn thành", time: "2023", body: "" }] },
  quote: { quote: "Làm chậm một chút để người đọc hiểu nhanh hơn.", name: "" },
  text: { title: "Tôi bắt đầu từ đâu", body: "Tôi đi cùng người trong chuyện vài ngày trước khi viết dòng đầu tiên.\nBản nháp nào cũng được đọc to một lần, chỗ nào vấp thì sửa." },
  faq: { items: [{ q: "Bạn bắt đầu được khi nào?", a: "Thường là trong vòng hai tuần. Việc gấp thì nhắn trước, tôi sẽ xếp lại lịch." }, { q: "Bạn có làm từ xa không?", a: "Có. Tôi gặp trực tiếp buổi đầu nếu tiện, sau đó trao đổi qua gọi hình." }] },
  logos: { items: ["Tiệm sách Mở", "Vườn hoa Tháng Chạp", "Nhà hát Bến Sông", "Quán Hiên"].map((name) => ({ name, image: "", url: "" })) },
};
/** Nội dung ví dụ để xem thử một khối */
export const demoProps = (type: string): BlockProps | undefined => SHOWN[type];

/** Vài nghề cần tranh ví dụ riêng cho đúng việc */
const SHOWN_FOR: Record<string, Record<string, BlockProps>> = {
  // Bìa đã dùng tranh Người gác rừng nên game đó xếp sau
  "lam-game": { games: { items: [2, 3, 0, 1].map((at) => (SHOWN.games.items as Item[])[at]) } },
  bep: { gallery: { images: ["xe-hang-dau-ngo", "trai-cay-mien-tay", "bep-mua", "quan-pho"].map(art) } },
  "nhiep-anh": { gallery: { images: ["sau-con-mua", "nguoi-tren-song", "dem-long-den", "vuon-san-thuong", "nha-kinh-binh-minh", "kinh-te"].map(art) } },
  "kien-truc": {
    moodboard: { images: ["nha-kinh-binh-minh", "nha-pho-co", "day-nha-pho", "vuon-san-thuong", "san-benh-vien"].map(art) },
    gallery: { images: ["nha-pho-co", "nha-kinh-binh-minh", "day-nha-pho", "nha-ong"].map(art) },
    beforeafter: { before: art("so-phac-thao"), after: art("nha-pho-co") },
    casestudy: { title: "Nhà ống có vườn", image: art("nha-ong"), problem: "Nhà dài và hẹp, phòng giữa tối cả ngày.", solution: "Mở giếng trời ở giữa, trồng cây suốt ba tầng.", result: "Ban ngày không phải bật đèn, mùa hè mát hơn." },
  },
};

const NO_ART_COVER: Record<string, string> = { "nhiep-anh": "xuong-doc" };
const demoOf = (doc: PageDoc): PageDoc => ({ ...doc, blocks: doc.blocks.map((block) => {
  const cover = NO_ART_COVER[doc.theme.profession ?? ""];
  const props = { ...block.props, ...SHOWN[block.type], ...SHOWN_FOR[doc.theme.profession ?? ""]?.[block.type] };
  if (block.type === "hero" && !props.image && cover) props.image = art(cover);
  return { ...block, props };
}) });

/** Mẫu thứ hai của từng nghề: [phong cách, kiểu ảnh bìa, tranh] */
const SECOND_LOOK: Record<string, [style: string, hero: string, image?: string]> = {
  "lap-trinh": ["pixel", "cover", "pixel-giao-hang"], "thiet-ke": ["phong-tranh", "split", "ap-phich-but-chi"], "lam-game": ["pixel", "cover", "pixel-giao-hang"],
  "hoat-hinh": ["phac-thao", "split", "so-phac-thao"], "kien-truc": ["ap-phich", "split", "nha-ong"],
};
const lookName = (theme: PageDoc["theme"]) => ART_STYLES.find((style) => style.id === theme.style)?.name ?? "";

/** Dựng một mẫu trong showcase.ts: giữ tiếng Việt làm bản gốc, để riêng hai bản dịch */
function showcase(item: Showcase): PageTemplate {
  const words: NonNullable<PageTemplate["words"]> = {};
  const picture = (at: number) => art(item.pictures ? item.pictures[at] : at ? `tac-pham/${item.id}-${at}` : item.id);
  const read: Translate = (line) => {
    if (/^@\d$/.test(line)) return picture(Number(line[1]));
    const [vi, en, zh] = line.split("~");
    if (zh !== undefined) words[vi] = { en, zh };
    return vi;
  };
  const [name, title, bio, location] = item.owner.map((line) => read(line));
  const email = mailOf(name);
  const rows = <T, R extends string[]>(from: R[] | undefined, sample: T[], fill: (row: R, index: number) => Partial<T>): T[] =>
    from?.map((row, index) => ({ ...sample[index % sample.length], id: String(index + 1), ...fill(row.map((line) => read(line)) as R, index) })) ?? sample;
  const data: PortfolioData = {
    ...SAMPLE_DATA,
    owner: { ...SAMPLE_DATA.owner, username: name, title, bio, location, email, images_url: art(`nguoi/${item.face}`) },
    skills: item.skills.map((line, index) => ({ id: String(index + 1), name: read(line), level: 92 - index * 6, category: null })),
    projects: rows(item.works, SAMPLE_DATA.projects, ([work, description], index) => ({ title: work, description, thumbnail: picture(index + 1), tech: [], demo_url: null, github_url_fe: null })),
    experiences: rows(item.path, SAMPLE_DATA.experiences, ([company_name, position, description]) => ({ company_name, position, description })),
    certificates: rows(item.certificates, SAMPLE_DATA.certificates, ([certificate, organization]) => ({ name: certificate, organization })),
    articles: rows(item.articles, SAMPLE_DATA.articles, ([article, summary, publisher_name], index) => ({ title: article, summary, publisher_name, category: null, thumbnail_url: picture(index + 1) })),
    achievements: rows(item.results, SAMPLE_DATA.achievements, ([result, metric_value, metric_unit]) => ({ title: result, metric_value, metric_unit, description: "", organization: null })),
    research: rows(item.research, SAMPLE_DATA.research, ([paper, summary, organization]) => ({ title: paper, summary, organization })),
  };
  const style = ART_STYLES.find((one) => one.id === item.style)!;
  const pairs = item.blocks.map(([type, variant, keep = {}, demo = {}]) => {
    const block = newBlock(type, variant, translateAll(keep, read));
    return { block, shown: { ...block, props: { ...block.props, ...translateAll(demo, read) } } };
  });
  const doc: PageDoc = { version: 1, mode: "guided", theme: { ...style.theme, ...item.theme, profession: item.job }, blocks: pairs.map(({ block }) => block) };
  return { id: item.id, name: read(item.name), hint: read(item.hint), profession: item.job, price: 0, doc, demo: { ...doc, blocks: pairs.map(({ shown }) => shown) }, data, words };
}

/** Nghề đã có trang dựng riêng làm mẫu chính thì không cần thêm mẫu tự ghép */
const LED_BY_SHOWCASE = new Set(["du-lich", "the-thao", "nong-nghiep", "lam-dep", "thu-y", "su-kien", "am-nhac", "nghien-cuu", "ky-su", "thu-cong", "thoi-trang", "kinh-te", "bao-chi", "y-te", "luat", "giao-vien", "sinh-vien"]);

const first: Omit<PageTemplate, "demo">[] = PROFESSIONS.filter((item) => !LED_BY_SHOWCASE.has(item.id)).map((item) => ({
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
  return [{ id: `${item.id}-${style.id}`, name: `${item.name} 2`, hint: `Phong cách ${style.name.toLowerCase()}`, look: { job: item.name, style: style.name }, profession: item.id, price: 0, doc: { version: 1 as const, mode: "guided" as const, theme: { ...style.theme, profession: item.id }, blocks }, data: sampleFor(item.name, item.id, PEOPLE[item.id]?.[1]) }];
});

/** Mẫu miễn phí đi kèm app */
const fixedIds = (doc: PageDoc): PageDoc => ({ ...doc, blocks: doc.blocks.map((block, index) => ({ ...block, id: `mau-${index}` })) });
// Id cố định để trang dựng trên server và trên trình duyệt khớp nhau, docFrom sẽ đổi id khi có người dùng mẫu
export const BUILT_IN: PageTemplate[] = [...[...FOCUS_SHOWCASE, ...REDO_SHOWCASE, ...FIFTH_SHOWCASE, ...FOURTH_SHOWCASE, ...THIRD_SHOWCASE, ...SHOWCASE, ...MORE_SHOWCASE].map(showcase), ...[...first, ...second].map((item) => ({ ...item, demo: demoOf(item.doc) }))]
  .map((item) => ({ ...item, doc: fixedIds(item.doc), demo: fixedIds(item.demo) }));
export const styleOf = (item: PageTemplate) => lookName(item.doc.theme);

/** Mỗi lần dùng mẫu phải có id khối mới, nếu không hai trang sẽ trùng id */
export const docFrom = (item: PageTemplate): PageDoc => structuredClone({ ...item.doc, blocks: item.doc.blocks.map((block) => ({ ...block, id: uid() })) });

/** Tên và mô tả của mẫu theo ngôn ngữ của web */
export const templateWords = (item: PageTemplate, lang: Locale, t: Translate) => item.look
  ? { name: `${t(item.look.job)} 2`, hint: t("Phong cách {}", t(item.look.style).toLowerCase()) }
  : { name: wordsOf(item, lang, t)(item.name), hint: wordsOf(item, lang, t)(item.hint) };

/** Tra bản dịch đi kèm mẫu trước, không có mới tra từ điển chung */
const wordsOf = (item: PageTemplate, lang: Locale, t: Translate): Translate => (text, ...values) =>
  (lang !== "vi" && item.words?.[text]?.[lang]) || t(text, ...values);

/** Mẫu có sẵn viết bằng tiếng Việt, đổi sang ngôn ngữ người dùng đang chọn. Câu admin tự viết không có bản dịch thì giữ nguyên */
export function localTemplate(item: PageTemplate, lang: Locale, t: Translate): PageTemplate {
  const say = wordsOf(item, lang, t);
  const local = (doc: PageDoc): PageDoc => ({ ...doc, theme: { ...doc.theme, lang }, blocks: translateAll(doc.blocks, say) });
  return { ...item, ...templateWords(item, lang, t), doc: local(item.doc), demo: local(item.demo), data: translateAll(item.data, say) };
}

/** Mẫu admin tạo trên server. Theme kiểu cũ không có khối nào nên không mở được trong trình ghép */
export function fromServer(item: ThemeTemplate): PageTemplate | null {
  const doc = templateDoc<PageDoc>(item);
  if (!doc) return null;
  const job = profession(doc.theme?.profession);
  const page = { ...doc, theme: doc.theme ?? {} };
  return { id: item.id, name: item.name, hint: item.description ?? "", profession: job?.id, price: Number(item.price) || 0, doc: page, demo: page, data: sampleFor(job?.name ?? SAMPLE_DATA.owner.title ?? "", job?.id) };
}

// Admin nhận cả mẫu đang ẩn, nhưng kho thì chỉ bày mẫu đang hiện
const BUILT_IN_IDS = new Set(BUILT_IN.map((item) => item.id));
export const isBuiltIn = (id: string) => BUILT_IN_IDS.has(id);

export const allTemplates = (server: ThemeTemplate[] = []): PageTemplate[] => [...BUILT_IN, ...server.filter((item) => item.is_active !== false).flatMap((item) => fromServer(item) ?? [])];
