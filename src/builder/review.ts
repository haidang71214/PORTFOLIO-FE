import type { Translate } from "@/i18n/core";
import { blockType } from "./catalog";
import { blockData, isBare } from "./own";
import type { Block, PageDoc, PortfolioData } from "./types";

export interface Task {
  id: string;
  done: boolean;
  name: string;
  hint: string;
  href: string;
}

/** Câu nhắc trong khối mới, người dùng phải thay bằng nội dung của mình */
const PLACEHOLDER = /^(Tên (trường|sản phẩm|nơi đến|người trả lời|giải|game|cảnh|nhân vật|dự án|người nói)$|Tiêu đề( biểu đồ)?$|Ngành học$|Nơi trao$|Chức danh$|Phần bạn làm$|Dịch vụ thứ|Khách nhận được gì|Viết |Dán lời|Lời ngắn và|Nhân vật là ai|Chuyện gì xảy ra|Khung tiếp theo|Đối tác \d|Khách hàng gặp|Bạn đã làm gì|Sau đó mọi thứ|Câu nói bạn)/;
/** Những khối mà ví dụ có sẵn trông như thật, để nguyên là nói sai về mình */
const LOOKS_REAL = new Set(["stats", "techstack", "table", "chart"]);

const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : Array.isArray(value) ? value.flatMap(strings) : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];

/** Khối còn nguyên câu mẫu. translate là bộ dịch theo ngôn ngữ của trang, vì câu mẫu đã được dịch lúc thêm khối */
export function hasSample(block: Block, translate: Translate) {
  const defaults = blockType(block.type)?.defaults;
  if (!defaults) return false;
  const now = new Set(strings(block.props));
  if (strings(defaults).some((line) => PLACEHOLDER.test(line) && (now.has(line) || now.has(translate(line))))) return true;
  if (!LOOKS_REAL.has(block.type)) return false;
  const kept = [...(defaults.items as unknown[] ?? []), ...(defaults.rows as unknown[] ?? [])].map((item) => strings(item).filter(Boolean));
  const mine = [...(block.props.items as unknown[] ?? []), ...(block.props.rows as unknown[] ?? [])].map((item) => strings(item).join("\n"));
  return kept.some((lines) => mine.includes(lines.join("\n")) || mine.includes(lines.map((line) => translate(line)).join("\n")));
}

export const sampleBlocks = (doc: PageDoc, translate: Translate) => doc.blocks.filter((block) => !block.hidden && hasSample(block, translate));

/** Khối danh sách chưa có mục nào, người xem sẽ không thấy */
export const emptyBlocks = (doc: PageDoc, data: PortfolioData) => doc.blocks.filter((block) => !block.hidden && isBare(block, data));

/** Việc còn thiếu trước khi gửi link, xếp theo thứ tự nhà tuyển dụng để ý */
export function reviewPage(doc: PageDoc, data: PortfolioData, published: boolean, translate: Translate, t: Translate): Task[] {
  const { owner } = data;
  const has = (type: string) => doc.blocks.some((block) => block.type === type && !block.hidden);
  const sample = sampleBlocks(doc, translate);
  const empty = emptyBlocks(doc, data);
  const names = (blocks: Block[]) => [...new Set(blocks.map((block) => t(blockType(block.type)?.name ?? "")))].join(", ");
  /** Nhiều nhất trong hồ sơ hoặc trong một khối tự nhập trên trang */
  const most = (count: (from: PortfolioData) => number) => Math.max(count(data), ...doc.blocks.filter((block) => !block.hidden).map((block) => count(blockData(block, data))));
  const shown = most((from) => from.projects.filter((item) => item.thumbnail).length);
  const open = (block?: Block) => `/manager/builder${block ? `?khoi=${block.id}` : ""}`;
  return [
    { id: "intro", done: !!owner.title && !!owner.bio, name: t("Viết nghề nghiệp và giới thiệu ngắn"), hint: t("Hai dòng đầu tiên người xem đọc."), href: "/manager/portfolio" },
    { id: "photo", done: !!owner.images_url, name: t("Thêm ảnh của bạn"), hint: t("Trang có mặt người dễ nhớ hơn."), href: "/profile" },
    { id: "projects", done: shown >= 2, name: t("Có ít nhất hai dự án kèm ảnh"), hint: shown ? t("Mới có một dự án có ảnh.") : t("Chọn việc bạn tự hào nhất, không cần nhiều."), href: "/manager/projects" },
    { id: "skills", done: most((from) => from.skills.length) >= 3, name: t("Ghi ít nhất ba kỹ năng"), hint: t("Chọn những việc bạn làm được ngay."), href: "/manager/portfolio?muc=skills" },
    { id: "contact", done: has("contact"), name: t("Có khối liên hệ trên trang"), hint: t("Để người ta biết nhắn cho bạn ở đâu."), href: "/manager/builder" },
    { id: "sample", done: !sample.length, name: t("Thay hết câu mẫu"), hint: sample.length ? t("Còn ở: {}.", names(sample)) : "", href: open(sample[0]) },
    { id: "empty", done: !empty.length, name: t("Không để khối trống"), hint: empty.length ? t("Chưa nhập gì cho: {}.", names(empty)) : "", href: open(empty[0]) },
    { id: "send", done: published, name: t("Xuất bản và gửi link"), hint: t("Bấm Xuất bản ở góc phải trình ghép."), href: "/manager/builder" },
  ];
}
