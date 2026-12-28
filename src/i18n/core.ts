export type Locale = "vi" | "en" | "zh";
export type Dict = Record<string, string>;
export type Translate = (text: string, ...values: unknown[]) => string;

export const LOCALES: { id: Locale; name: string; short: string; tag: string }[] = [
  { id: "vi", name: "Tiếng Việt", short: "VI", tag: "vi-VN" },
  { id: "en", name: "English", short: "EN", tag: "en-GB" },
  { id: "zh", name: "简体中文", short: "中", tag: "zh-CN" },
];
export const isLocale = (value: unknown): value is Locale => LOCALES.some((item) => item.id === value);
export const localeTag = (locale: Locale) => LOCALES.find((item) => item.id === locale)!.tag;

/**
 * Câu tiếng Việt trong code chính là khoá để tra bản dịch, thiếu bản dịch thì hiện tiếng Việt.
 * Mỗi {} trong câu nhận một giá trị theo thứ tự. Ngôn ngữ nào cần đảo chỗ thì viết {1}, {2}.
 */
export function lookup(dict: Dict | undefined, text: string, values: unknown[] = []): string {
  const bare = text.trim();
  const found = dict?.[bare];
  const line = found === undefined ? text : text.replace(bare, () => found);
  if (!values.length) return line;
  let next = 0;
  return line.replace(/\{(\d*)\}/g, (_, at: string) => String(values[at ? Number(at) - 1 : next++] ?? ""));
}

/** Dịch mọi câu nằm trong một khối dữ liệu có sẵn. Câu người dùng tự viết không có trong từ điển nên giữ nguyên */
export function translateAll<T>(value: T, t: Translate): T {
  if (typeof value === "string") return t(value) as T;
  if (Array.isArray(value)) return value.map((item: unknown) => translateAll(item, t)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, translateAll(item as unknown, t)])) as T;
  return value;
}

/** Chỉ dịch chữ trong khối. Mã loại và mã mẫu phải giữ nguyên: "experience" vừa là mã, vừa là bản tiếng Anh của "kinh nghiệm" */
export const translateProps = <T extends { props: unknown }>(blocks: T[], t: Translate): T[] =>
  blocks.map((block) => ({ ...block, props: translateAll(block.props, t) }));

/** Từ bản dịch tìm lại câu tiếng Việt gốc. Hai câu dịch ra giống nhau ("Kỹ năng", "kỹ năng") thì lấy câu viết hoa, vì đó là tiêu đề */
export function backwards(dict: Dict = {}): Map<string, string> {
  const found = new Map<string, string>();
  const isTitle = (text: string) => text[0] !== text[0]?.toLowerCase();
  for (const [vi, text] of Object.entries(dict)) {
    const old = found.get(text);
    if (old === undefined || (!isTitle(old) && isTitle(vi))) found.set(text, vi);
  }
  return found;
}
