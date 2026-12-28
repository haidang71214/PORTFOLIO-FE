import type { Block, BlockPosition, PageDoc } from "./types";

/** Bề rộng của trang ở chế độ tự do. Mọi toạ độ tính trên khổ này */
export const CANVAS = 1200;
/** Hẹp hơn mức này thì trang tự do xếp thành một cột */
export const COLUMN_BELOW = 720;

export const readingOrder = (blocks: Block[]): Block[] =>
  [...blocks].sort((a, b) => (a.pos?.y ?? 0) - (b.pos?.y ?? 0) || (a.pos?.x ?? 0) - (b.pos?.x ?? 0));

export const canvasHeight = (blocks: Block[]) =>
  Math.max(200, ...blocks.filter((block) => !block.hidden && block.pos).map(({ pos }) => pos!.y + pos!.h));

/** Khối trải hết bề ngang trang */
const isFull = ({ x, w }: BlockPosition) => x <= 0 && x + w >= CANVAS;
const shareWidth = (a: BlockPosition, b: BlockPosition) => a.x < b.x + b.w && b.x < a.x + a.w;
/** Vị trí và chiều cao có thể lệch vài px vì làm tròn */
const ROUNDING = 2;

/**
 * Vị trí lưu lại chỉ đúng với chiều cao lúc lưu. Khối cao lên hay thấp đi thì những khối nằm dưới nó
 * phải dời theo, nếu không sẽ đè lên nhau. Khối hẹp mà người dùng cố ý xếp chồng thì vẫn chồng,
 * còn hai khối cùng trải hết bề ngang thì luôn nối tiếp nhau.
 */
export function settle(blocks: Block[], heights: Record<string, number>): Block[] {
  const done: { old: BlockPosition; now: BlockPosition }[] = [];
  const moved = new Map<string, BlockPosition>();
  for (const block of readingOrder(blocks)) {
    const old = block.pos;
    if (!old || block.hidden) continue;
    const above = done.filter((item) => shareWidth(item.old, old));
    const isBelow = (item: { old: BlockPosition }) => old.y >= item.old.y + item.old.h - ROUNDING;
    const under = above.filter((item) => isBelow(item) || (isFull(item.old) && isFull(old)));
    const covered = above.filter((item) => !under.includes(item)).at(-1);
    const nearest = under.filter(isBelow).sort((a, b) => b.old.y + b.old.h - a.old.y - a.old.h)[0];
    let { y } = old;
    if (covered) y += covered.now.y - covered.old.y;
    else if (nearest) y += nearest.now.y + nearest.now.h - nearest.old.y - nearest.old.h;
    y = Math.max(0, y, ...under.map(({ now }) => now.y + now.h));
    // Lệch 1px là do làm tròn. Phải bỏ qua hẳn, nếu không mỗi lần đo các khối dưới lại trôi thêm 1px
    const height = heights[block.id] ?? old.h;
    const now = { ...old, y, h: Math.abs(height - old.h) > 1 ? height : old.h };
    done.push({ old, now });
    if (now.y !== old.y || now.h !== old.h) moved.set(block.id, now);
  }
  return moved.size ? blocks.map((block) => moved.has(block.id) ? { ...block, pos: moved.get(block.id) } : block) : blocks;
}

/** Chiều cao từng khối, tính trên khổ trang chứ không phải cỡ đang thu phóng */
export const heightsOf = (elements: Iterable<HTMLElement>, id: (element: HTMLElement) => string | undefined): Record<string, number> =>
  Object.fromEntries([...elements].map((element) => [id(element), element.offsetHeight]));

/** Khối đang xếp lần lượt có chiều cao đo được, thành vị trí tự do trông y như cũ */
export function toFree(doc: PageDoc, heights: Record<string, number>): PageDoc {
  let blocks = doc.blocks;
  doc.blocks.forEach(({ id, hidden, pos: known }, index) => {
    if (known) return;
    const h = Math.round(heights[id] ?? 200);
    // Khối thêm sau, nằm trước một khối đã có chỗ, thì chen vào đúng đó và đẩy phần dưới xuống. Còn lại nối vào cuối
    const next = blocks.slice(index + 1).find((block) => block.pos && !block.hidden)?.pos;
    const y = next ? next.y : Math.max(0, ...blocks.filter((block) => block.pos && !block.hidden).map((block) => block.pos!.y + block.pos!.h));
    const pos: BlockPosition = { x: 0, y, w: CANVAS, h, z: Math.min(index + 1, 999) };
    blocks = blocks.map((block) => block.id === id ? { ...block, pos }
      : next && !hidden && block.pos && block.pos.y >= y ? { ...block, pos: { ...block.pos, y: block.pos.y + h } } : block);
  });
  return { ...doc, mode: "free", blocks };
}

/** Về lại chế độ có hướng dẫn: xếp theo thứ tự nhìn từ trên xuống, vị trí tự do vẫn giữ */
export const toGuided = (doc: PageDoc): PageDoc => ({ ...doc, mode: "guided", blocks: readingOrder(doc.blocks) });

/** Bỏ khoảng trống trên cùng, ví dụ chỗ của menu vì bản in không có menu */
export function fromTop(blocks: Block[]): Block[] {
  const top = Math.min(...blocks.flatMap((block) => block.pos && !block.hidden ? [block.pos.y] : []));
  return top > 0 && Number.isFinite(top) ? blocks.map((block) => block.pos ? { ...block, pos: { ...block.pos, y: block.pos.y - top } } : block) : blocks;
}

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
