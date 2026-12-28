import type { PhraseBook } from "@/i18n/core";
import { BLOCK_TYPES } from "./catalog";
import { BUILT_IN } from "./templates";

const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];

/** Câu riêng của mọi mẫu có sẵn, để đổi ngôn ngữ trang thì tiêu đề của mẫu cũng đổi theo */
export const TEMPLATE_WORDS: PhraseBook = Object.assign({}, ...BUILT_IN.map((item) => item.words ?? {}).reverse());

/** Câu tiếng Việt vốn có trong các khối và các mẫu */
export const BLOCK_WORDS: ReadonlySet<string> = new Set([
  ...BLOCK_TYPES.flatMap((type) => strings(type.defaults)),
  ...BUILT_IN.flatMap((item) => item.doc.blocks.flatMap((block) => strings(block.props))),
]);
