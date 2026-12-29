import { ART_MOTIONS, FRAME_MOTIONS } from "./scenes";
import type { BlockProps } from "./types";
import { MORE_VARIANTS } from "./catalog-more";

export type FieldKind = "text" | "textarea" | "url" | "image" | "images" | "select" | "list" | "strings" | "component" | "code" | "date" | "percent";

export interface Field {
  key: string;
  label: string;
  kind: FieldKind;
  hint?: string;
  options?: { value: string; label: string }[];
  fields?: Field[]; // cho kind "list"
}

export interface Variant {
  id: string;
  name: string;
  animated?: boolean;
}

export type DataSource = "skills" | "experiences" | "certificates" | "projects" | "articles" | "achievements" | "research";

export interface BlockType {
  id: string;
  name: string;
  group: string;
  /** Có sẵn dữ liệu từ hồ sơ, người dùng sửa ngay trong khối cũng được (own.ts) */
  source?: DataSource;
  variants: Variant[];
  fields: Field[];
  defaults: BlockProps;
}

/** Bốn ngăn của kho khối, mỗi ngăn gom vài nhóm (group) của các loại khối */
export const SHELVES: { id: string; name: string; groups: string[] }[] = [
  { id: "ve-ban", name: "Về bạn", groups: ["mo-dau", "nghe-nghiep", "uy-tin"] },
  { id: "san-pham", name: "Sản phẩm", groups: ["san-pham"] },
  { id: "theo-nganh", name: "Theo ngành", groups: ["theo-nganh"] },
  { id: "noi-dung", name: "Nội dung", groups: ["noi-dung", "lien-he", "bo-cuc"] },
];

// "id:Tên" là mẫu thường, "id*:Tên" là mẫu có chuyển động
const variants = (...items: string[]): Variant[] =>
  items.map((item) => {
    const [id, name] = item.split(":");
    return id.endsWith("*") ? { id: id.slice(0, -1), name, animated: true } : { id, name };
  });

const text = (key: string, label: string, hint?: string): Field => ({ key, label, kind: "text", hint });
const area = (key: string, label: string, hint?: string): Field => ({ key, label, kind: "textarea", hint });
const url = (key: string, label: string): Field => ({ key, label, kind: "url" });
const image = (key: string, label: string): Field => ({ key, label, kind: "image" });
const items = (label: string, ...fields: Field[]): Field => ({ key: "items", label, kind: "list", fields });
const TITLE = text("title", "Tiêu đề");
const fromProfile = "Để trống thì lấy từ hồ sơ của bạn";

const HERO_FIELDS = [
  text("title", "Dòng chữ lớn", "Để trống thì hiện tên của bạn"),
  text("role", "Nghề nghiệp", fromProfile),
  area("body", "Giới thiệu ngắn", fromProfile),
  text("button", "Chữ trên nút"),
  url("buttonUrl", "Nút mở link nào"),
  image("image", "Ảnh"),
];

const BASE_TYPES: BlockType[] = [
  // ── 1. Mở đầu ──────────────────────────────────────────────────────
  {
    id: "hero", name: "Ảnh bìa", group: "mo-dau",
    variants: variants("split:Chữ trái, ảnh phải", "center:Căn giữa", "cover:Ảnh phủ kín", "left:Chữ khổ lớn", "card:Thẻ giới thiệu", "portrait:Chân dung cao", "rise*:Tên trồi lên", "roles*:Đổi nghề liên tục", "tilt*:Ảnh nghiêng theo chuột", "shapes*:Hình khối trôi"),
    fields: [...HERO_FIELDS, { key: "roles", label: "Các nghề luân phiên", kind: "strings", hint: "Dùng cho mẫu Đổi nghề liên tục" }],
    defaults: { title: "", role: "", body: "", button: "Liên hệ với tôi", buttonUrl: "#contact", image: "", roles: [] },
  },
  {
    id: "intro", name: "Giới thiệu", group: "mo-dau",
    variants: variants("plain:Đoạn văn", "photo:Kèm ảnh", "columns:Hai cột", "facts:Kèm thông tin nhanh"),
    fields: [TITLE, area("body", "Nội dung", fromProfile), image("image", "Ảnh"), items("Thông tin nhanh", text("label", "Mục"), text("value", "Nội dung"))],
    defaults: { title: "Về tôi", body: "", image: "", items: [{ label: "Đang ở", value: "Việt Nam" }, { label: "Hình thức", value: "Toàn thời gian" }] },
  },
  {
    id: "stats", name: "Con số nổi bật", group: "mo-dau",
    variants: variants("row:Một hàng", "cards:Từng ô", "big:Một số lớn", "ledger:Dạng sổ", "roll*:Số lăn như đồng hồ"),
    fields: [TITLE, items("Con số", text("value", "Con số"), text("label", "Ý nghĩa"))],
    defaults: { title: "", items: [{ value: "5", label: "năm làm nghề" }, { value: "24", label: "dự án đã giao" }, { value: "12", label: "khách hàng quay lại" }] },
  },
  {
    id: "cta", name: "Nút kêu gọi", group: "mo-dau",
    variants: variants("banner:Dải màu", "split:Chữ trái, nút phải", "box:Khung viền", "inline:Một dòng"),
    fields: [TITLE, area("body", "Nội dung"), text("button", "Chữ trên nút"), url("buttonUrl", "Nút mở link nào")],
    defaults: { title: "Bạn đang tìm người làm cùng?", body: "Gửi cho tôi vài dòng về công việc của bạn.", button: "Nhắn cho tôi", buttonUrl: "#contact" },
  },
  // ── 2. Nghề nghiệp ─────────────────────────────────────────────────
  {
    id: "skills", name: "Kỹ năng", group: "nghe-nghiep", source: "skills",
    variants: variants("bars:Thanh mức độ", "chips:Nhãn nhỏ", "grouped:Theo nhóm", "grid:Lưới ô", "dots:Chấm mức độ", "list:Danh sách", "cloud:Chữ to nhỏ", "marquee*:Chạy ngang", "orbit*:Bay quanh ảnh"),
    fields: [TITLE],
    defaults: { title: "Kỹ năng" },
  },
  {
    id: "experience", name: "Kinh nghiệm", group: "nghe-nghiep", source: "experiences",
    variants: variants("timeline:Dòng thời gian", "cards:Thẻ", "table:Bảng", "split:Hai cột", "accordion:Bấm để mở", "draw*:Đường kẻ tự vẽ"),
    fields: [TITLE],
    defaults: { title: "Kinh nghiệm" },
  },
  {
    id: "education", name: "Học vấn", group: "nghe-nghiep",
    variants: variants("list:Danh sách", "cards:Thẻ", "timeline:Dòng thời gian", "highlight:Nổi bật trường mới nhất"),
    fields: [TITLE, items("Trường, khoá học", text("name", "Tên trường"), text("degree", "Ngành, bằng cấp"), text("time", "Thời gian"), area("body", "Ghi chú"))],
    defaults: { title: "Học vấn", items: [{ name: "Tên trường", degree: "Ngành học", time: "2020 đến 2024", body: "" }] },
  },
  {
    id: "services", name: "Dịch vụ", group: "nghe-nghiep",
    variants: variants("grid:Lưới", "list:Danh sách kèm giá", "columns:Cột", "accordion:Bấm để mở", "flip*:Thẻ lật hai mặt"),
    fields: [TITLE, items("Dịch vụ", text("name", "Tên"), area("body", "Mô tả"), text("price", "Giá"))],
    defaults: { title: "Tôi nhận làm", items: [{ name: "Dịch vụ thứ nhất", body: "Khách nhận được gì từ dịch vụ này.", price: "" }, { name: "Dịch vụ thứ hai", body: "Khách nhận được gì từ dịch vụ này.", price: "" }, { name: "Dịch vụ thứ ba", body: "Khách nhận được gì từ dịch vụ này.", price: "" }] },
  },
  // ── 3. Sản phẩm ────────────────────────────────────────────────────
  {
    id: "projects", name: "Dự án", group: "san-pham", source: "projects",
    variants: variants("grid:Lưới ảnh", "feature:Một dự án lớn", "rows:Từng hàng", "alternating:Ảnh so le", "masonry:Ô cao thấp", "list:Danh sách chữ", "spotlight:Bấm để xem", "stack*:Xếp chồng khi cuộn", "drag*:Kéo ngang", "follow*:Ảnh theo chuột"),
    fields: [TITLE],
    defaults: { title: "Dự án" },
  },
  {
    id: "gallery", name: "Thư viện ảnh", group: "san-pham",
    variants: variants("grid:Lưới vuông", "masonry:Ô cao thấp", "strip:Dải ngang", "mosaic:Ảnh lớn, ảnh nhỏ", "framed:Có khung", "drift*:Tự trôi", "coverflow*:Xoay 3D", "swipe*:Chồng ảnh vuốt"),
    fields: [TITLE, { key: "images", label: "Ảnh", kind: "images" }],
    defaults: { title: "Hình ảnh", images: [] },
  },
  {
    id: "casestudy", name: "Bài phân tích dự án", group: "san-pham",
    variants: variants("story:Kể chuyện", "steps:Từng bước", "split:Vấn đề và cách làm", "results:Nhấn vào kết quả"),
    fields: [TITLE, image("image", "Ảnh"), area("problem", "Vấn đề"), area("solution", "Cách làm"), area("result", "Kết quả")],
    defaults: { title: "Tên dự án", image: "", problem: "Khách hàng gặp khó khăn gì?", solution: "Bạn đã làm gì để giải quyết?", result: "Sau đó mọi thứ thay đổi ra sao?" },
  },
  {
    id: "screens", name: "Màn hình sản phẩm", group: "san-pham",
    variants: variants("tour*:Điện thoại tự lật màn", "trio*:Ba điện thoại", "desk*:Máy tính và điện thoại", "long*:Trang web tự cuộn", "wall*:Bức tường màn hình"),
    fields: [TITLE, area("body", "Lời giới thiệu"), items("Màn hình", image("image", "Ảnh chụp màn hình"), text("name", "Tên màn hình"), text("body", "Mô tả ngắn"))],
    defaults: { title: "Tên sản phẩm", body: "", items: [{ image: "", name: "", body: "" }] },
  },
  {
    id: "video", name: "Video", group: "san-pham",
    variants: variants("wide:Khổ rộng", "split:Kèm lời giới thiệu", "cards:Nhiều video"),
    fields: [TITLE, area("body", "Lời giới thiệu"), items("Video", text("name", "Tên video"), url("url", "Link YouTube hoặc Vimeo"))],
    defaults: { title: "Video", body: "", items: [{ name: "", url: "" }] },
  },
  {
    id: "beforeafter", name: "Ảnh trước và sau", group: "san-pham",
    variants: variants("slider:Kéo để so sánh", "side:Đặt cạnh nhau"),
    fields: [TITLE, image("before", "Ảnh trước"), image("after", "Ảnh sau")],
    defaults: { title: "Trước và sau", before: "", after: "" },
  },
  {
    id: "layers", name: "Tranh nhiều lớp", group: "san-pham",
    variants: variants("wide*:Khổ rộng", "full*:Tràn viền"),
    fields: [text("title", "Chú thích"), items("Lớp, từ xa tới gần", image("image", "Ảnh nền trong suốt, cùng khổ với nhau"), { key: "idle", label: "Tự chuyển động", kind: "select", options: [{ value: "", label: "Chỉ trôi theo chuột" }, { value: "float", label: "Bay lơ lửng" }, { value: "breathe", label: "Thở nhẹ" }, { value: "drift", label: "Trôi chậm ngang" }] })],
    defaults: { title: "", items: [] },
  },
  // ── 4. Uy tín ──────────────────────────────────────────────────────
  {
    id: "testimonials", name: "Lời nhận xét", group: "uy-tin",
    variants: variants("grid:Lưới", "single:Một lời lớn", "bubbles:Bong bóng chat", "split:Tiêu đề bên trái", "wall:Bức tường", "rows*:Trôi hai hàng", "auto*:Tự chuyển"),
    fields: [TITLE, items("Lời nhận xét", area("quote", "Nội dung"), text("name", "Người nói"), text("role", "Chức danh"))],
    defaults: { title: "Mọi người nói gì", items: [{ quote: "Dán lời nhận xét thật của khách hoặc đồng nghiệp vào đây.", name: "Tên người nói", role: "Chức danh" }, { quote: "Lời ngắn và cụ thể sẽ thuyết phục hơn.", name: "Tên người nói", role: "Chức danh" }] },
  },
  {
    id: "certificates", name: "Chứng chỉ", group: "uy-tin", source: "certificates",
    variants: variants("grid:Lưới", "list:Danh sách", "framed:Khung treo tường", "shelf:Kéo ngang"),
    fields: [TITLE],
    defaults: { title: "Chứng chỉ" },
  },
  {
    id: "awards", name: "Giải thưởng", group: "uy-tin",
    variants: variants("list:Danh sách", "medals:Huy chương", "years:Theo năm"),
    fields: [TITLE, items("Giải thưởng", text("name", "Tên giải"), text("by", "Nơi trao"), text("year", "Năm"))],
    defaults: { title: "Giải thưởng", items: [{ name: "Tên giải", by: "Nơi trao", year: "2025" }] },
  },
  {
    id: "logos", name: "Logo đối tác", group: "uy-tin",
    variants: variants("row:Một hàng", "grid:Lưới", "boxed:Từng ô", "marquee*:Chạy ngang"),
    fields: [TITLE, items("Đối tác", text("name", "Tên"), image("image", "Logo"), url("url", "Link"))],
    defaults: { title: "Đã làm việc cùng", items: [{ name: "Đối tác 1", image: "", url: "" }, { name: "Đối tác 2", image: "", url: "" }, { name: "Đối tác 3", image: "", url: "" }] },
  },
  // ── 5. Theo ngành ──────────────────────────────────────────────────
  {
    id: "techstack", name: "Công nghệ sử dụng", group: "theo-nganh",
    variants: variants("grid:Lưới", "table:Bảng", "layers:Từng tầng"),
    fields: [TITLE, items("Nhóm công nghệ", text("name", "Nhóm"), text("tools", "Công nghệ", "Cách nhau bằng dấu phẩy"))],
    defaults: { title: "Công nghệ tôi dùng", items: [{ name: "Giao diện", tools: "React, Next.js, Tailwind" }, { name: "Máy chủ", tools: "NestJS, MySQL, Redis" }, { name: "Vận hành", tools: "Docker, GitHub Actions" }] },
  },
  {
    id: "code", name: "Đoạn code", group: "theo-nganh",
    variants: variants("panel:Khung code", "split:Kèm giải thích", "tabs:Nhiều file", "typing*:Tự gõ"),
    fields: [TITLE, area("body", "Giải thích"), items("File", text("name", "Tên file"), { key: "code", label: "Code", kind: "code" })],
    defaults: { title: "Một đoạn code tôi thích", body: "", items: [{ name: "chao.ts", code: "const chao = (ten: string) => {\n  return `Xin chào ${ten}!`;\n};\n\nchao(\"bạn\");" }] },
  },
  {
    id: "articles", name: "Bài báo", group: "theo-nganh", source: "articles",
    variants: variants("list:Danh sách", "lead:Bài chính lớn", "cards:Thẻ", "clippings:Mẩu báo cắt", "ticker*:Bản tin chạy chữ"),
    fields: [TITLE],
    defaults: { title: "Bài đã đăng" },
  },
  {
    id: "metrics", name: "Thành tựu bằng số liệu", group: "theo-nganh", source: "achievements",
    variants: variants("tiles:Từng ô", "bars:Biểu đồ thanh", "table:Bảng", "grow*:Cột tự mọc"),
    fields: [TITLE],
    defaults: { title: "Kết quả đạt được" },
  },
  {
    id: "research", name: "Nghiên cứu", group: "theo-nganh", source: "research",
    variants: variants("list:Danh mục", "cards:Thẻ", "abstract:Kèm tóm tắt"),
    fields: [TITLE],
    defaults: { title: "Nghiên cứu" },
  },
  {
    id: "chart", name: "Biểu đồ", group: "theo-nganh",
    variants: variants("line*:Đường tăng giảm", "columns*:Cột đứng", "race*:Thanh đua theo thời gian", "heat*:Bản đồ nóng lạnh", "slope*:Đầu kỳ và cuối kỳ", "waffle*:Một trăm ô", "jars*:Hũ đầy dần", "coins*:Chồng xu"),
    fields: [TITLE, area("body", "Biểu đồ này nói điều gì"), text("labels", "Các mốc, cách nhau bằng dấu phẩy", "Ví dụ: Th1, Th2, Th3"), text("unit", "Đơn vị"), items("Dòng số liệu", text("name", "Tên"), text("values", "Các số, cách nhau bằng dấu phẩy", "Số lẻ viết 4.5. Hũ, chồng xu và một trăm ô chỉ dùng số cuối")), text("source", "Nguồn số liệu")],
    defaults: { title: "Tiêu đề biểu đồ", body: "", labels: "Th1, Th2, Th3, Th4, Th5, Th6", unit: "%", source: "", items: [{ name: "Mục thứ nhất", values: "18, 24, 22, 35, 41, 56" }, { name: "Mục thứ hai", values: "30, 28, 33, 31, 36, 38" }, { name: "Mục thứ ba", values: "12, 15, 21, 20, 26, 29" }] },
  },
  {
    id: "interview", name: "Phỏng vấn", group: "theo-nganh",
    variants: variants("portrait:Chân dung bên câu trả lời", "transcript:Bản ghi hỏi đáp", "tape*:Băng ghi âm", "subtitles*:Phụ đề trên ảnh"),
    fields: [TITLE, text("name", "Người trả lời"), text("role", "Họ là ai"), image("image", "Ảnh"), items("Câu hỏi", text("q", "Câu hỏi"), area("a", "Trả lời"))],
    defaults: { title: "Trò chuyện", name: "Tên người trả lời", role: "", image: "", items: [{ q: "Viết câu hỏi thứ nhất", a: "Viết câu trả lời của họ." }, { q: "Viết câu hỏi thứ hai", a: "Viết câu trả lời của họ." }] },
  },
  {
    id: "route", name: "Chuyến đi", group: "theo-nganh",
    variants: variants("map*:Bản đồ đường đi", "days:Từng ngày", "passes:Cuống vé"),
    fields: [TITLE, area("body", "Lời dẫn"), items("Chặng", text("name", "Nơi đến"), text("time", "Khi nào"), area("body", "Chuyện ở đó"), image("image", "Ảnh"))],
    defaults: { title: "Chuyến đi", body: "", items: [{ name: "Tên nơi đến", time: "Ngày 1", body: "Viết chuyện xảy ra ở chặng này.", image: "" }, { name: "Tên nơi đến", time: "Ngày 2", body: "Viết chuyện xảy ra ở chặng này.", image: "" }] },
  },
  {
    id: "moodboard", name: "Bảng ý tưởng", group: "theo-nganh",
    variants: variants("collage:Ảnh ghép", "swatches:Bảng màu"),
    fields: [TITLE, { key: "images", label: "Ảnh", kind: "images" }, { key: "colors", label: "Mã màu", kind: "strings", hint: "Ví dụ #1d7a46" }],
    defaults: { title: "Bảng ý tưởng", images: [], colors: ["#1d7a46", "#f2c14e", "#e4572e", "#29335c"] },
  },
  {
    id: "showreel", name: "Showreel", group: "theo-nganh",
    variants: variants("cinema:Rạp chiếu", "shots:Kèm danh sách cảnh"),
    fields: [TITLE, text("role", "Bạn làm phần nào", "Ví dụ: diễn hoạt nhân vật 2D"), url("url", "Link YouTube hoặc Vimeo"), items("Cảnh trong reel", text("time", "Phút"), text("name", "Tên cảnh hoặc dự án"), text("work", "Phần bạn làm"))],
    defaults: { title: "Showreel", role: "Viết rõ phần việc của bạn trong reel.", url: "", items: [{ time: "0:00", name: "Tên cảnh", work: "Phần bạn làm" }] },
  },
  {
    id: "character", name: "Bảng nhân vật", group: "theo-nganh",
    variants: variants("sheet:Một nhân vật lớn", "lineup:Đứng xếp hàng", "turn*:Kéo để xoay"),
    fields: [text("title", "Tên nhân vật hoặc tiêu đề"), text("role", "Vai trong game hoặc phim"), area("body", "Mô tả"), items("Hình", image("image", "Hình"), text("name", "Góc nhìn hoặc tên"))],
    defaults: { title: "Tên nhân vật", role: "", body: "Nhân vật là ai, vì sao bạn vẽ như vậy.", items: [{ image: "", name: "Mặt trước" }, { image: "", name: "Mặt bên" }, { image: "", name: "Mặt sau" }] },
  },
  {
    id: "process", name: "Từ phác thảo tới hoàn thiện", group: "theo-nganh",
    variants: variants("final:Bản cuối trước", "film:Cuộn phim ngang", "scrub*:Kéo để hoàn thiện dần"),
    fields: [TITLE, items("Các bước, bản cuối để sau cùng", image("image", "Ảnh"), text("name", "Tên bước"), area("body", "Ghi chú"))],
    defaults: { title: "Tôi vẽ như thế nào", items: [{ image: "", name: "Phác thảo", body: "" }, { image: "", name: "Lên nét", body: "" }, { image: "", name: "Hoàn thiện", body: "" }] },
  },
  {
    id: "games", name: "Tủ game", group: "theo-nganh",
    variants: variants("shelf:Kệ bìa game", "feature:Một game lớn", "credits:Danh sách vai trò"),
    fields: [TITLE, items("Game", text("name", "Tên game"), image("image", "Ảnh bìa"), text("role", "Bạn làm phần nào"), text("platform", "Nền tảng"), text("year", "Năm"), url("url", "Link"))],
    defaults: { title: "Game đã làm", items: [{ name: "Tên game", image: "", role: "Phần bạn làm", platform: "PC", year: "2026", url: "" }, { name: "Tên game", image: "", role: "Phần bạn làm", platform: "Điện thoại", year: "2025", url: "" }, { name: "Tên game", image: "", role: "Phần bạn làm", platform: "Web", year: "2024", url: "" }] },
  },
  {
    id: "storyboard", name: "Storyboard", group: "theo-nganh",
    variants: variants("panels:Từng khung", "play*:Tự chạy như phim"),
    fields: [TITLE, items("Khung hình", image("image", "Hình"), area("body", "Diễn biến"))],
    defaults: { title: "Storyboard", items: [{ image: "", body: "Chuyện gì xảy ra trong khung này." }, { image: "", body: "Khung tiếp theo." }, { image: "", body: "Khung tiếp theo." }] },
  },
  // ── 6. Nội dung ────────────────────────────────────────────────────
  {
    id: "text", name: "Văn bản", group: "noi-dung",
    variants: variants("one:Một cột", "two:Hai cột", "aside:Tiêu đề bên lề", "lead:Mở đầu chữ lớn", "light*:Sáng dần khi cuộn"),
    fields: [TITLE, area("body", "Nội dung")],
    defaults: { title: "Tiêu đề", body: "Viết nội dung của bạn ở đây. Xuống dòng để tách đoạn." },
  },
  {
    id: "quote", name: "Trích dẫn", group: "noi-dung",
    variants: variants("big:Chữ lớn", "side:Gạch bên trái", "card:Trên nền màu", "words*:Hiện từng từ"),
    fields: [area("quote", "Câu trích"), text("name", "Của ai")],
    defaults: { quote: "Câu nói bạn luôn nhớ khi làm việc.", name: "" },
  },
  {
    id: "faq", name: "Hỏi đáp", group: "noi-dung",
    variants: variants("accordion:Bấm để mở", "columns:Hai cột", "list:Hiện hết"),
    fields: [TITLE, items("Câu hỏi", text("q", "Câu hỏi"), area("a", "Trả lời"))],
    defaults: { title: "Câu hỏi thường gặp", items: [{ q: "Bạn bắt đầu được khi nào?", a: "Viết câu trả lời ở đây." }, { q: "Bạn có làm từ xa không?", a: "Viết câu trả lời ở đây." }] },
  },
  {
    id: "table", name: "Bảng", group: "noi-dung",
    variants: variants("simple:Kẻ ngang", "striped:Xen màu"),
    fields: [TITLE, text("head", "Tên các cột", "Cách nhau bằng dấu |"), { key: "rows", label: "Các dòng", kind: "strings", hint: "Mỗi ô cách nhau bằng dấu |" }],
    defaults: { title: "Bảng giá", head: "Gói | Thời gian | Giá", rows: ["Cơ bản | 1 tuần | Liên hệ", "Đầy đủ | 3 tuần | Liên hệ"] },
  },
  // ── 7. Liên hệ ─────────────────────────────────────────────────────
  {
    id: "contact", name: "Thông tin liên hệ", group: "lien-he",
    variants: variants("split:Hai cột", "center:Căn giữa", "card:Danh thiếp", "lines:Từng dòng", "magnet*:Nút hút theo chuột"),
    fields: [TITLE, area("body", "Lời nhắn"), text("email", "Email", fromProfile), text("phone", "Điện thoại"), text("place", "Địa điểm", fromProfile)],
    defaults: { title: "Liên hệ", body: "Tôi thường trả lời trong ngày.", email: "", phone: "", place: "" },
  },
  {
    id: "social", name: "Mạng xã hội", group: "lien-he",
    variants: variants("icons:Biểu tượng", "list:Danh sách", "buttons:Nút", "roll*:Chữ lật khi chạm"),
    fields: [TITLE, items("Link khác", text("name", "Tên"), url("url", "Link"))],
    defaults: { title: "Tìm tôi ở đây", items: [] },
  },
  {
    id: "cv", name: "Nút tải CV", group: "lien-he",
    variants: variants("button:Nút giữa trang", "bar:Thanh ngang"),
    fields: [TITLE, text("button", "Chữ trên nút"), url("url", "Link file CV")],
    defaults: { title: "Xem đầy đủ trong CV", button: "Mở CV", url: "" },
  },
  // ── 8. Bố cục ──────────────────────────────────────────────────────
  {
    id: "divider", name: "Dải phân cách", group: "bo-cuc",
    variants: variants("line:Đường kẻ", "space:Khoảng trống", "dots:Dấu chấm", "label:Kẻ kèm chữ", "ticker*:Dải chữ chạy", "wave*:Dải sóng"),
    fields: [text("title", "Chữ", "Dùng cho mẫu có chữ")],
    defaults: { title: "Cảm ơn bạn đã ghé" },
  },
  {
    id: "menu", name: "Menu", group: "bo-cuc",
    variants: variants("bar:Thanh trên cùng", "center:Căn giữa", "pill:Nổi, bo tròn"),
    fields: [text("title", "Tên trang", "Để trống thì hiện tên của bạn")],
    defaults: { title: "" },
  },
  {
    id: "footer", name: "Chân trang", group: "bo-cuc",
    variants: variants("simple:Một dòng", "columns:Chia cột", "big:Tên khổ lớn"),
    fields: [text("title", "Lời kết")],
    defaults: { title: "Cảm ơn bạn đã xem." },
  },
];

export const BLOCK_TYPES: BlockType[] = BASE_TYPES.map((type) => ({ ...type, variants: [...type.variants, ...variants(...(MORE_VARIANTS[type.id] ?? []))] }));

export const CUSTOM_TYPE: BlockType = {
  id: "custom", name: "Component của tôi", group: "cua-toi",
  variants: variants("small:Nhỏ", "medium:Vừa", "full:Rộng hết trang"),
  fields: [
    { key: "componentId", label: "Component", kind: "component" },
    { key: "motion", label: "Chuyển động", kind: "select", options: [
      { value: "", label: "Đứng yên" },
      { value: "float", label: "Trôi nhẹ" },
      { value: "spin", label: "Xoay chậm" },
      { value: "reveal", label: "Hiện khi cuộn tới" },
    ] },
    text("title", "Mô tả hình", "Trình đọc màn hình sẽ đọc dòng này"),
  ],
  defaults: { componentId: "", motion: "", title: "" },
};

/** Khối có ảnh thì chọn được cách ảnh và khung chuyển động */
const PICTURE_SOURCES = new Set<DataSource>(["projects", "certificates", "articles"]);
const hasPicture = (type: BlockType) =>
  type.id !== "layers" && ((type.source && PICTURE_SOURCES.has(type.source))
  || type.fields.some((field) => field.kind === "image" || field.kind === "images" || field.fields?.some((inner) => inner.kind === "image")));

export const ART_FIELDS: Field[] = [
  { key: "artMotion", label: "Tranh chuyển động", kind: "select", options: ART_MOTIONS.map(({ value, label }) => ({ value, label })) },
  { key: "frameMotion", label: "Khung tranh", kind: "select", options: FRAME_MOTIONS },
];
export const fieldsOf = (type: BlockType): Field[] => hasPicture(type) ? [...type.fields, ...ART_FIELDS] : type.fields;

const BY_ID = new Map([...BLOCK_TYPES, CUSTOM_TYPE].map((type) => [type.id, type]));
export const blockType = (id: string) => BY_ID.get(id);
