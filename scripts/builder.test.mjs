import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import en from "../src/i18n/en.ts";
import zh from "../src/i18n/zh.ts";
import { between, translateProps } from "../src/i18n/core.ts";
import { avoidPageBreaks, canvasHeight, fromTop, settle, toFree } from "../src/builder/layout.ts";

const read = (file) => readFileSync(new URL(`../src/builder/${file}`, import.meta.url), "utf8");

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
  const motions = read("motions.ts").split("const BY_TYPE")[1].split("\n};")[0];
  const known = new Set([...motions.matchAll(/^ {2}(\w+): \[/gm)].map(([, id]) => id));
  const types = [...read("catalog.ts").split("BlockType[] = [")[1].matchAll(/^ {4}id: "([\w-]+)"|^ {2}\{ id: "([\w-]+)"/gm)].map(([, a, b]) => a ?? b);
  assert.ok(types.length > 30, `chỉ đọc được ${types.length} loại khối`);
  assert.deepEqual(types.filter((id) => !known.has(id)), []);
});

const dicts = { vi: {}, en, zh };
const book = { "Những cỗ máy": { en: "The machines", zh: "那些机器" }, "Có máy cần lên dây?": { en: "Got a machine to wind up?", zh: "有机器要上发条吗？" } };
const go = (props, from, to, inBlocks) => translateProps([{ id: "a1", type: "experience", variant: "research", props }], between(from, to, dicts, book, inBlocks))[0];

test("đổi ngôn ngữ trang thì chữ đổi, mã khối giữ nguyên", () => {
  for (const to of ["en", "zh"]) {
    const start = { title: "Kỹ năng", own: [{ name: "Tự viết" }] };
    const there = go(start, "vi", to);
    assert.equal(there.type, "experience");
    assert.equal(there.variant, "research");
    assert.notEqual(there.props.title, "Kỹ năng");
    assert.deepEqual(go(there.props, to, "vi").props, start);
  }
});

test("câu riêng của mẫu cũng đổi theo ngôn ngữ, đi vòng nào cũng về đúng câu gốc", () => {
  const start = { title: "Những cỗ máy", body: "Có máy cần lên dây?", mine: "Câu tôi tự viết" };
  const english = go(start, "vi", "en").props;
  assert.deepEqual(english, { title: "The machines", body: "Got a machine to wind up?", mine: "Câu tôi tự viết" });
  const chinese = go(english, "en", "zh").props;
  assert.equal(chinese.title, "那些机器");
  assert.deepEqual(go(chinese, "zh", "vi").props, start);
});

test("hai câu dịch ra giống nhau thì về lại câu vốn có trong khối", () => {
  assert.equal(en["Giao diện"], en["Kiểu trình bày"]);
  assert.equal(go({ name: "Look" }, "en", "vi").props.name, "Giao diện");
  assert.equal(go({ name: "Look" }, "en", "vi", new Set(["Kiểu trình bày"])).props.name, "Kiểu trình bày");
});

test("bản in bỏ khoảng trống của menu trên đầu trang", () => {
  assert.deepEqual(tops(fromTop([at("a", 76, 100), at("b", 200, 50)])), { a: 0, b: 124 });
  const blocks = page();
  assert.equal(fromTop(blocks), blocks);
});

test("trích dẫn trong mẫu không để trống, vì khối trống thì không hiện ra", () => {
  for (const file of ["showcase", "showcase-more", "showcase-third", "showcase-fourth", "showcase-fifth", "showcase-focus", "showcase-redo"]) {
    assert.doesNotMatch(read(`${file}.ts`), /\["quote", "\w+", \{ quote: ""/, file);
  }
});
