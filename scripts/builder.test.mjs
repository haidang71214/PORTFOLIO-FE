import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import en from "../src/i18n/en.ts";
import zh from "../src/i18n/zh.ts";
import { backwards, translateProps } from "../src/i18n/core.ts";
import { avoidPageBreaks, canvasHeight, settle, toFree } from "../src/builder/layout.ts";

const at = (id, y, h, x = 0, w = 1200) => ({ id, type: "text", variant: "a", props: {}, pos: { x, y, w, h, z: 1 } });
const tops = (blocks) => Object.fromEntries(blocks.map(({ id, pos }) => [id, pos.y]));
const noOverlap = (blocks) => {
  const sorted = blocks.filter((block) => !block.hidden).sort((a, b) => a.pos.y - b.pos.y);
  sorted.slice(1).forEach(({ id, pos }, index) => assert.ok(pos.y >= sorted[index].pos.y + sorted[index].pos.h, `${id} đè lên ${sorted[index].id}`));
};
const page = () => [at("du-an", 0, 320), at("code", 320, 500), at("cuoi", 820, 300)];

test("khối cao lên thì các khối dưới dời xuống", () => {
  const blocks = settle(page(), { "du-an": 1900, code: 500, cuoi: 300 });
  assert.deepEqual(tops(blocks), { "du-an": 0, code: 1900, cuoi: 2400 });
  assert.equal(canvasHeight(blocks), 2700);
});

test("khối thấp đi thì khối dưới dời lên, khoảng cách giữ nguyên", () => {
  assert.deepEqual(tops(settle([at("a", 0, 900), at("b", 940, 100)], { a: 400 })), { a: 0, b: 440 });
});

test("trang đã lưu lúc đang đè nhau thì được gỡ ra", () => {
  noOverlap(settle([at("du-an", 0, 1900), at("code", 320, 500), at("cuoi", 820, 300)], {}));
});

test("không đổi hoặc chỉ lệch 1px thì giữ nguyên, làm hai lần vẫn vậy", () => {
  const blocks = page();
  assert.equal(settle(blocks, { "du-an": 320, code: 500, cuoi: 300 }), blocks);
  assert.equal(settle(blocks, { "du-an": 321, code: 499, cuoi: 301 }), blocks);
  const heights = { "du-an": 1900, code: 610, cuoi: 300 };
  const once = settle(blocks, heights);
  assert.equal(settle(once, heights), once);
});

test("khối hẹp cố ý đặt chồng thì đi theo khối nền", () => {
  const blocks = settle([at("tren", 0, 200), at("nen", 200, 600), at("hep", 300, 80, 100, 300)], { tren: 500 });
  assert.deepEqual(tops(blocks), { tren: 0, nen: 500, hep: 600 });
});

test("khối đang ẩn không chiếm chỗ", () => {
  const blocks = settle([at("a", 0, 200), { ...at("an", 200, 400), hidden: true }, at("b", 200, 100)], { a: 300, an: 900 });
  assert.equal(tops(blocks).b, 300);
});

test("khối thêm sau nằm đúng thứ tự khi sang trang tự do", () => {
  const bare = (id) => { const { pos: _, ...block } = at(id, 0, 0); return block; };
  const heights = { a: 100, moi: 250, cuoi: 50 };
  assert.deepEqual(tops(toFree({ version: 1, theme: {}, blocks: [bare("a"), bare("moi"), bare("cuoi")] }, heights).blocks), { a: 0, moi: 100, cuoi: 350 });
  const { blocks } = toFree({ version: 1, theme: {}, blocks: [at("a", 0, 100), bare("moi"), at("cuoi", 100, 50)] }, heights);
  assert.deepEqual(tops(blocks), { a: 0, moi: 100, cuoi: 350 });
  noOverlap(blocks);
});

test("bản in chia trang sau khi đo lại vẫn không đè nhau", () => {
  noOverlap(avoidPageBreaks(settle(page(), { "du-an": 1500, code: 700, cuoi: 300 }), 1697));
});

test("loại khối nào cũng có chuyển động riêng", () => {
  const read = (file) => readFileSync(new URL(`../src/builder/${file}`, import.meta.url), "utf8");
  const motions = read("motions.ts").split("const BY_TYPE")[1].split("\n};")[0];
  const known = new Set([...motions.matchAll(/^ {2}(\w+): \[/gm)].map(([, id]) => id));
  const types = [...read("catalog.ts").split("BlockType[] = [")[1].matchAll(/^ {4}id: "([\w-]+)"|^ {2}\{ id: "([\w-]+)"/gm)].map(([, a, b]) => a ?? b);
  assert.ok(types.length > 30, `chỉ đọc được ${types.length} loại khối`);
  assert.deepEqual(types.filter((id) => !known.has(id)), []);
});

test("đổi ngôn ngữ trang thì chữ đổi, mã khối giữ nguyên", () => {
  for (const dict of [en, zh]) {
    const back = backwards(dict);
    const [block] = translateProps([{ id: "a1", type: "experience", variant: "research", props: { title: dict["Kỹ năng"], own: [{ name: "Tự viết" }] } }], (text) => back.get(text) ?? text);
    assert.deepEqual(block, { id: "a1", type: "experience", variant: "research", props: { title: "Kỹ năng", own: [{ name: "Tự viết" }] } });
  }
});
