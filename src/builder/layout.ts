import type { Block, BlockPosition, PageDoc } from "./types";

/** Bề rộng của trang ở chế độ tự do. Mọi toạ độ tính trên khổ này */
export const CANVAS = 1200;
/** Hẹp hơn mức này thì trang tự do xếp thành một cột */
export const COLUMN_BELOW = 720;

export const readingOrder = (blocks: Block[]): Block[] =>
  [...blocks].sort((a, b) => (a.pos?.y ?? 0) - (b.pos?.y ?? 0) || (a.pos?.x ?? 0) - (b.pos?.x ?? 0));

export const canvasHeight = (blocks: Block[]) =>
  Math.max(200, ...blocks.filter((block) => !block.hidden && block.pos).map(({ pos }) => pos!.y + pos!.h));

/** Khối đang xếp lần lượt có chiều cao đo được, thành vị trí tự do trông y như cũ */
export function toFree(doc: PageDoc, heights: Record<string, number>): PageDoc {
  let bottom = canvasHeight(doc.blocks.filter((block) => block.pos));
  if (!doc.blocks.some((block) => block.pos)) bottom = 0;
  const blocks = doc.blocks.map((block, index) => {
    if (block.pos) return block;
    const h = Math.round(heights[block.id] ?? 200);
    const pos: BlockPosition = { x: 0, y: bottom, w: CANVAS, h, z: Math.min(index + 1, 999) };
    if (!block.hidden) bottom += h;
    return { ...block, pos };
  });
  return { ...doc, mode: "free", blocks };
}

/** Về lại chế độ có hướng dẫn: xếp theo thứ tự nhìn từ trên xuống, vị trí tự do vẫn giữ */
export const toGuided = (doc: PageDoc): PageDoc => ({ ...doc, mode: "guided", blocks: readingOrder(doc.blocks) });

/** Bản in của trang tự do: nhóm khối chồng nhau nào nằm vắt qua hai trang giấy thì dời cả nhóm xuống trang sau */
export function avoidPageBreaks(blocks: Block[], pageHeight: number): Block[] {
  const groups: { top: number; bottom: number; blocks: Block[] }[] = [];
  for (const block of readingOrder(blocks)) {
    if (!block.pos) return blocks;
    const { y, h } = block.pos;
    const last = groups.at(-1);
    if (last && y < last.bottom) {
      last.blocks.push(block);
      last.bottom = Math.max(last.bottom, y + h);
    } else groups.push({ top: y, bottom: y + h, blocks: [block] });
  }
  let shift = 0;
  return groups.flatMap(({ top, bottom, blocks: group }) => {
    const height = bottom - top;
    const inPage = (top + shift) % pageHeight;
    if (height <= pageHeight && inPage + height > pageHeight) shift += pageHeight - inPage;
    return group.map((block) => ({ ...block, pos: { ...block.pos!, y: block.pos!.y + shift } }));
  });
}
