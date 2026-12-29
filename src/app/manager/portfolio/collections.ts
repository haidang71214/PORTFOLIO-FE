import type { Experience, JournalistArticle, Certificate, Skill } from "@/types";
import type { PortfolioData } from "@/builder/types";
import { getLocale, localeTag, t } from "@/i18n";

export interface DataField {
  key: string;
  label: string;
  kind?: "text" | "area" | "date" | "url" | "number" | "select" | "image";
  required?: boolean;
  placeholder?: string;
  options?: [value: string, label: string][];
  /** Hai ô ngắn đứng cạnh nhau */
  half?: boolean;
  /** Số ký tự nhiều nhất server nhận */
  max?: number;
}
export type Values = Record<string, string>;
export interface Row { id: string; title: string; sub: string; image?: string | null; values: Values }
export type CollectionId = "skills" | "experiences" | "certificates" | "articles" | "achievements" | "research";
export interface Collection { id: CollectionId; name: string; one: string; empty: string; fields: DataField[] }

const day = (value?: string | null) => value?.slice(0, 10) ?? "";
const show = (value?: string | null) => value ? new Date(value).toLocaleDateString(localeTag(getLocale()), { timeZone: "UTC" }) : "";
const join = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(", ");

const CATEGORIES: [string, string][] = [
  ["politics", "Chính trị"], ["economics", "Kinh tế"], ["society", "Xã hội"], ["culture", "Văn hoá"], ["technology", "Công nghệ"], ["education", "Giáo dục"],
  ["health", "Sức khoẻ"], ["sports", "Thể thao"], ["entertainment", "Giải trí"], ["environment", "Môi trường"], ["science", "Khoa học"], ["investigation", "Điều tra"],
];
const UNITS: [string, string][] = [
  ["%", "%"], ["VND", "VND"], ["Tỷ VNĐ", "Tỷ VNĐ"], ["USD", "USD"], ["Triệu USD", "Triệu USD"], ["EUR", "EUR"], ["people", "Người"], ["customers", "Khách hàng"], ["projects", "Dự án"], ["bps", "Điểm cơ bản (bps)"],
];

export const COLLECTIONS: Collection[] = [
  {
    id: "skills", name: "Kỹ năng", one: "kỹ năng", empty: "Ghi những kỹ năng bạn dùng được ngay trong công việc.",
    fields: [
      { key: "name", label: "Tên kỹ năng", max: 50, required: true, placeholder: "Figma, phỏng vấn, tiếng Anh" },
      { key: "level", label: "Mức độ, từ 0 đến 100", kind: "number", placeholder: "80", half: true },
      { key: "category", label: "Nhóm", max: 30, placeholder: "Thiết kế", half: true },
    ],
  },
  {
    id: "experiences", name: "Kinh nghiệm", one: "kinh nghiệm", empty: "Công việc, thực tập, hoạt động tình nguyện đều tính.",
    fields: [
      { key: "position", label: "Vị trí", max: 100, required: true, placeholder: "Nhà thiết kế" },
      { key: "company_name", label: "Nơi làm", max: 150, required: true, placeholder: "Studio Mây" },
      { key: "start_date", label: "Bắt đầu", kind: "date", required: true, half: true },
      { key: "end_date", label: "Kết thúc, để trống nếu đang làm", kind: "date", half: true },
      { key: "description", label: "Bạn đã làm gì", kind: "area" },
    ],
  },
  {
    id: "certificates", name: "Chứng chỉ", one: "chứng chỉ", empty: "Bằng cấp, khoá học đã hoàn thành.",
    fields: [
      { key: "name", label: "Tên chứng chỉ", max: 255, required: true, placeholder: "IELTS 7.0" },
      { key: "organization", label: "Nơi cấp", max: 150 },
      { key: "issue_date", label: "Ngày cấp", kind: "date", half: true },
      { key: "expiration_date", label: "Hết hạn", kind: "date", half: true },
      { key: "credential_id", label: "Mã chứng chỉ", max: 100 },
      { key: "credential_url", label: "Link kiểm tra", max: 255, kind: "url" },
      { key: "image", label: "Ảnh chứng chỉ", kind: "image" },
    ],
  },
  {
    id: "articles", name: "Bài báo", one: "bài báo", empty: "Bài đã đăng trên báo, tạp chí hoặc blog.",
    fields: [
      { key: "title", label: "Tiêu đề", max: 191, required: true },
      { key: "contentUrl", label: "Link bài", max: 191, kind: "url", required: true },
      { key: "publisherName", label: "Nơi đăng", max: 191, required: true, placeholder: "Báo Tuổi Trẻ" },
      { key: "category", label: "Chuyên mục", kind: "select", options: CATEGORIES, half: true },
      { key: "publishedAt", label: "Ngày đăng", kind: "date", half: true },
      { key: "summary", label: "Tóm tắt", kind: "area" },
      { key: "image", label: "Ảnh bài", kind: "image" },
    ],
  },
  {
    id: "achievements", name: "Thành tựu bằng số", one: "thành tựu", empty: "Kết quả đo được, ví dụ tăng doanh thu 32%.",
    fields: [
      { key: "title", label: "Kết quả", max: 191, required: true, placeholder: "Tăng doanh thu kênh online" },
      { key: "metricValue", label: "Con số", max: 191, placeholder: "32", half: true },
      { key: "metricUnit", label: "Đơn vị", kind: "select", options: UNITS, half: true },
      { key: "organization", label: "Nơi làm", max: 191, half: true },
      { key: "achievedAt", label: "Ngày đạt", kind: "date", half: true },
      { key: "description", label: "Bạn đã làm thế nào", kind: "area" },
    ],
  },
  {
    id: "research", name: "Nghiên cứu", one: "nghiên cứu", empty: "Báo cáo, luận văn, khảo sát bạn đã làm.",
    fields: [
      { key: "title", label: "Tên nghiên cứu", max: 191, required: true },
      { key: "organization", label: "Nơi thực hiện", max: 191, half: true },
      { key: "publishedAt", label: "Ngày công bố", kind: "date", half: true },
      { key: "summary", label: "Tóm tắt", kind: "area" },
      { key: "fileUrl", label: "Link tới file hoặc bài", max: 191, kind: "url" },
    ],
  },
];

export const skillRow = (item: Skill): Row => ({ id: item.id, title: item.name, sub: join(item.category, item.level === null ? "" : `${item.level}%`), values: { name: item.name, level: item.level === null ? "" : String(item.level), category: item.category ?? "" } });
export const experienceRow = (item: Experience): Row => ({ id: item.id, title: item.position, sub: item.end_date ? t("{}, {} đến {}", item.company_name, show(item.start_date), show(item.end_date)) : t("{}, {} đến nay", item.company_name, show(item.start_date)), values: { position: item.position, company_name: item.company_name, start_date: day(item.start_date), end_date: day(item.end_date), description: item.description ?? "" } });
export const certificateRow = (item: Certificate): Row => ({ id: item.id, title: item.name, sub: join(item.organization, show(item.issue_date)), image: item.image_url, values: { name: item.name, organization: item.organization ?? "", issue_date: day(item.issue_date), expiration_date: day(item.expiration_date), credential_id: item.credential_id ?? "", credential_url: item.credential_url ?? "" } });
export const articleRow = (item: JournalistArticle): Row => ({ id: item.id, title: item.title, sub: join(item.publisher_name, t(CATEGORIES.find(([value]) => value === item.category)?.[1] ?? ""), show(item.published_at)), image: item.thumbnail_url, values: { title: item.title, contentUrl: item.content_url, publisherName: item.publisher_name, category: item.category ?? "", publishedAt: day(item.published_at), summary: item.summary ?? "" } });
export const achievementRow = (item: PortfolioData["achievements"][number]): Row => ({ id: item.id, title: item.title, sub: join([item.metric_value, t(UNITS.find(([value]) => value === item.metric_unit)?.[1] ?? "")].filter(Boolean).join(" "), item.organization, show(item.achieved_at)), values: { title: item.title, metricValue: item.metric_value ?? "", metricUnit: item.metric_unit ?? "", organization: item.organization ?? "", achievedAt: day(item.achieved_at), description: item.description ?? "" } });
export const researchRow = (item: PortfolioData["research"][number]): Row => ({ id: item.id, title: item.title, sub: join(item.organization, show(item.published_at)), values: { title: item.title, organization: item.organization ?? "", publishedAt: day(item.published_at), summary: item.summary ?? "", fileUrl: item.file_url ?? "" } });
