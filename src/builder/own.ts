import { blockType, type DataSource, type Field } from "./catalog";
import type { Block, Item, PortfolioData } from "./types";
import { embedUrl, isImageSrc, isPicture, list, str, strings } from "./utils";

// Khối có dữ liệu hồ sơ: chưa sửa gì thì lấy từ hồ sơ. Người dùng sửa ngay trong khối thì cả danh sách
// được chép vào props.own của khối đó, từ đấy hồ sơ và khối đi riêng.

const field = (key: string, label: string, kind: Field["kind"] = "text", hint?: string): Field => ({ key, label, kind, hint });

interface Kind<T> { fields: Field[]; toItem: (row: T) => Item; fromItem: (item: Item, id: string) => T }
const day = (value?: string | null) => value?.slice(0, 10) ?? "";
const or = (value?: string) => value?.trim() || null;
const words = (value?: string) => value?.trim() ?? "";

const KINDS: { [S in DataSource]: Kind<PortfolioData[S][number]> } = {
  skills: {
    fields: [field("name", "Tên kỹ năng"), field("level", "Mức độ, từ 0 đến 100", "percent"), field("category", "Nhóm")],
    toItem: (row) => ({ name: row.name, level: row.level === null ? "" : String(row.level), category: row.category ?? "" }),
    fromItem: (item, id) => ({ id, name: words(item.name), level: item.level ? Number(item.level) : null, category: or(item.category) }),
  },
  experiences: {
    fields: [field("position", "Vị trí"), field("company_name", "Nơi làm"), field("start_date", "Bắt đầu", "date"), field("end_date", "Kết thúc, để trống nếu đang làm", "date"), field("description", "Bạn đã làm gì", "textarea")],
    toItem: (row) => ({ position: row.position, company_name: row.company_name, start_date: day(row.start_date), end_date: day(row.end_date), description: row.description ?? "" }),
    fromItem: (item, id) => ({ id, position: words(item.position), company_name: words(item.company_name), start_date: words(item.start_date), end_date: or(item.end_date), description: or(item.description) }),
  },
  projects: {
    fields: [field("title", "Tên dự án"), field("description", "Mô tả", "textarea"), field("image", "Ảnh", "image"), field("tech", "Công nghệ", "text", "Cách nhau bằng dấu phẩy"), field("demo_url", "Link xem thử", "url"), field("github_url_fe", "Link code giao diện", "url"), field("github_url_be", "Link code máy chủ", "url")],
    toItem: (row) => ({ title: row.title, description: row.description ?? "", image: row.thumbnail || row.images[0] || "", tech: row.tech.join(", "), demo_url: row.demo_url ?? "", github_url_fe: row.github_url_fe ?? "", github_url_be: row.github_url_be ?? "" }),
    fromItem: (item, id) => ({ id, title: words(item.title), description: or(item.description), thumbnail: or(item.image), images: [], tech: words(item.tech).split(",").map(words).filter(Boolean), demo_url: or(item.demo_url), github_url_fe: or(item.github_url_fe), github_url_be: or(item.github_url_be) }),
  },
  certificates: {
    fields: [field("name", "Tên chứng chỉ"), field("organization", "Nơi cấp"), field("issue_date", "Ngày cấp", "date"), field("credential_url", "Link kiểm tra", "url"), field("image", "Ảnh chứng chỉ", "image")],
    toItem: (row) => ({ name: row.name, organization: row.organization ?? "", issue_date: day(row.issue_date), credential_url: row.credential_url ?? "", image: row.image_url ?? "" }),
    fromItem: (item, id) => ({ id, name: words(item.name), organization: or(item.organization), issue_date: or(item.issue_date), credential_url: or(item.credential_url), image_url: or(item.image) }),
  },
  articles: {
    fields: [field("title", "Tiêu đề"), field("content_url", "Link bài", "url"), field("publisher_name", "Nơi đăng"), field("category", "Chuyên mục"), field("published_at", "Ngày đăng", "date"), field("summary", "Tóm tắt", "textarea"), field("image", "Ảnh bài", "image")],
    toItem: (row) => ({ title: row.title, content_url: row.content_url, publisher_name: row.publisher_name, category: row.category ?? "", published_at: day(row.published_at), summary: row.summary ?? "", image: row.thumbnail_url ?? "" }),
    fromItem: (item, id) => ({ id, title: words(item.title), content_url: words(item.content_url), publisher_name: words(item.publisher_name), category: or(item.category), published_at: or(item.published_at), summary: or(item.summary), thumbnail_url: or(item.image) }),
  },
  achievements: {
    fields: [field("title", "Kết quả"), field("metric_value", "Con số"), field("metric_unit", "Đơn vị"), field("organization", "Nơi làm"), field("achieved_at", "Ngày đạt", "date"), field("description", "Bạn đã làm thế nào", "textarea")],
    toItem: (row) => ({ title: row.title, metric_value: String(row.metric_value ?? ""), metric_unit: row.metric_unit ?? "", organization: row.organization ?? "", achieved_at: day(row.achieved_at), description: row.description ?? "" }),
    fromItem: (item, id) => ({ id, title: words(item.title), metric_value: or(item.metric_value), metric_unit: or(item.metric_unit), organization: or(item.organization), achieved_at: or(item.achieved_at), description: or(item.description) }),
  },
  research: {
    fields: [field("title", "Tên nghiên cứu"), field("organization", "Nơi thực hiện"), field("published_at", "Ngày công bố", "date"), field("summary", "Tóm tắt", "textarea"), field("file_url", "Link tới file hoặc bài", "url")],
    toItem: (row) => ({ title: row.title, organization: row.organization ?? "", published_at: day(row.published_at), summary: row.summary ?? "", file_url: row.file_url ?? "" }),
    fromItem: (item, id) => ({ id, title: words(item.title), organization: or(item.organization), published_at: or(item.published_at), summary: or(item.summary), file_url: or(item.file_url) }),
  },
};

/** Ô nhập của một mục trong khối */
export const entryFields = (source: DataSource): Field[] => KINDS[source].fields;
export const hasOwn = (block: Block) => Array.isArray(block.props.own);

/** Danh sách để sửa: của riêng khối, chưa có thì chép từ hồ sơ */
export function entriesOf(block: Block, source: DataSource, data: PortfolioData): Item[] {
  if (hasOwn(block)) return list(block.props, "own");
  const { toItem } = KINDS[source] as Kind<unknown>;
  return data[source].map(toItem);
}

function ownRows(block: Block, source: DataSource) {
  const { fromItem } = KINDS[source] as Kind<unknown>;
  // Mục vừa thêm mà chưa gõ gì thì chưa hiện
  return list(block.props, "own").filter((item) => Object.values(item).some((value) => typeof value === "string" && value.trim())).map((item, index) => fromItem(item, `own-${index}`));
}

/** Dữ liệu mà khối này phải hiện */
export function blockData(block: Block, data: PortfolioData): PortfolioData {
  const source = blockType(block.type)?.source;
  return source && hasOwn(block) ? { ...data, [source]: ownRows(block, source) } : data;
}

/** Khối sống nhờ ảnh, video hay file. Thiếu thứ đó thì trang công khai không vẽ gì */
const LACKS: Record<string, (props: Block["props"]) => boolean> = {
  gallery: (props) => !strings(props, "images").some(isPicture),
  beforeafter: (props) => !str(props, "before") || !str(props, "after"),
  layers: (props) => !list(props).some((item) => isImageSrc(item.image)),
  video: (props) => !list(props).some((item) => embedUrl(item.url ?? "")),
  screens: (props) => !list(props).some((item) => isPicture(item.image)),
  showreel: (props) => !embedUrl(str(props, "url")),
};

/** Khối chưa có gì để người xem thấy, nên menu cũng không dẫn tới nó */
export function isBare(block: Block, data: PortfolioData): boolean {
  if (LACKS[block.type]?.(block.props)) return true;
  const source = blockType(block.type)?.source;
  return !!source && !blockData(block, data)[source].length;
}

/** Hồ sơ còn trống phần nào thì lấy phần người dùng đã nhập trên trang, cho CV và ảnh khi chia sẻ link */
export function pageData(blocks: Block[], data: PortfolioData): PortfolioData {
  return blocks.reduce((full, block) => {
    const source = blockType(block.type)?.source;
    return source && !block.hidden && hasOwn(block) && !full[source].length ? blockData(block, full) : full;
  }, data);
}
