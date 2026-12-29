// Vẽ các ảnh màn hình ví dụ cho khối Màn hình sản phẩm: bốn màn của một app giao hàng, ba trang web lấy từ mẫu có sẵn.
// Chạy lúc web đang mở: npx -p playwright node scripts/screen-pictures.mjs http://localhost:8080
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const [site = "http://localhost:8080"] = process.argv.slice(2);
const OUT = "public/art/man-hinh";
const STYLE = `*{box-sizing:border-box;margin:0}body{width:390px;height:824px;overflow:hidden;background:#f6f4fb;color:#231942;font:500 16px/1.4 "Be Vietnam Pro","Noto Sans",system-ui,sans-serif;padding:52px 22px 22px;display:flex;flex-direction:column;gap:16px}
h1{font-size:29px;line-height:1.15;letter-spacing:-.03em}small{color:#6d6388;font-size:14px}.card{background:#fff;border-radius:22px;padding:18px;box-shadow:0 6px 22px #2319420f}.row{display:flex;justify-content:space-between;align-items:center;gap:12px}.btn{margin-top:auto;background:#5b2bd9;color:#fff;border-radius:18px;padding:18px;text-align:center;font-weight:700}.pill{background:#e8defc;color:#4a1fc0;border-radius:99px;padding:6px 14px;font-size:14px;font-weight:700}.pic{width:58px;height:58px;border-radius:14px;object-fit:cover;flex:none}`;
const DISHES = Object.fromEntries(await Promise.all(["quan-pho-1", "quan-pho-2", "quan-pho-3", "bep-mua-4"].map(async (name) => [name, (await readFile(`public/art/tac-pham/${name}.webp`)).toString("base64")])));
const food = (name) => `<img class="pic" src="data:image/webp;base64,${DISHES[name]}">`;
const SCREENS = {
  "giao-1": `<div class="row"><small>Đơn số 18</small><span class="pill">Đang giao</span></div><h1>8 phút nữa tới nơi</h1>
    <svg viewBox="0 0 346 430" style="border-radius:26px;background:#e4def3"><g stroke="#fff" stroke-width="17" fill="none"><path d="M-10 90H360M-10 220H360M-10 340H360M70-10V450M190-10V450M300-10V450"/><path d="M-10 430L360 170" stroke-width="24"/></g><g fill="#cfe5cf"><rect x="86" y="106" width="88" height="96" rx="12"/><rect x="206" y="356" width="80" height="90" rx="12"/></g><path d="M70 380V220H190V90H300" fill="none" stroke="#5b2bd9" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="70" cy="380" r="13" fill="#fff" stroke="#5b2bd9" stroke-width="7"/><circle cx="190" cy="160" r="24" fill="#ff8a3d" stroke="#fff" stroke-width="5"/><circle cx="300" cy="90" r="14" fill="#231942"/></svg>
    <div class="card row"><div><b>Ngõ 12, căn cuối</b><br><small>Gọi trước khi tới, có chó con</small></div></div><div class="btn">Gọi cho khách</div>`,
  "giao-2": `<small>Đơn mới</small><h1>Bữa tối của nhà cô Sáu</h1>${[["quan-pho-1", "Phở bò tái", "2 tô"], ["quan-pho-2", "Gỏi cuốn", "6 cuốn"], ["bep-mua-4", "Xôi xoài", "1 phần"], ["quan-pho-3", "Cà phê phin", "2 ly"]].map(([pic, name, count]) => `<div class="card row">${food(pic)}<b style="flex:1">${name}</b><small>${count}</small></div>`).join("")}<div class="card row"><small>Quãng đường</small><b>2,4 km</b></div><div class="btn">Nhận đơn</div>`,
  "giao-3": `<small>Thứ Sáu, trời mưa</small><h1>Hôm nay được<br>412.000 đ</h1><div class="card"><div style="display:flex;align-items:flex-end;gap:10px;height:210px">${[42, 60, 48, 74, 100, 82, 30].map((height, index) => `<i style="flex:1;height:${height}%;border-radius:8px 8px 0 0;background:${index === 4 ? "#ff8a3d" : "#c9b8f5"}"></i>`).join("")}</div><div class="row" style="margin-top:8px">${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day) => `<small style="flex:1;text-align:center">${day}</small>`).join("")}</div></div>${[["Số đơn", "17"], ["Giờ chạy", "5 giờ 20"], ["Tiền thưởng mưa", "68.000 đ"]].map(([name, value]) => `<div class="card row"><small>${name}</small><b>${value}</b></div>`).join("")}<div class="btn">Xem cả tuần</div>`,
  "giao-4": `<style>body{background:#2a1a5e;color:#fff}.card{background:#ffffff18;box-shadow:none}small{color:#cfc4f2}</style><small>Khu phố của bạn</small><h1>Mưa lúc 9 giờ,<br>tạnh lúc 11 giờ</h1><div class="card" style="padding:26px 18px"><svg viewBox="0 0 310 230"><g fill="#fff"><circle cx="110" cy="100" r="46"/><circle cx="165" cy="78" r="58"/><circle cx="215" cy="106" r="42"/><rect x="84" y="100" width="160" height="48" rx="24"/></g><g stroke="#ffb36b" stroke-width="8" stroke-linecap="round"><path d="M110 172l-12 32M155 172l-12 32M200 172l-12 32M243 172l-12 32"/></g></svg></div>${[["9 giờ", "Mưa to, đường trơn"], ["10 giờ", "Mưa nhỏ dần"], ["11 giờ", "Tạnh, đơn tăng gấp đôi"]].map(([hour, what]) => `<div class="card row"><b>${hour}</b><small>${what}</small></div>`).join("")}<div class="btn" style="background:#ff8a3d;color:#231942">Nhắc tôi lúc 11 giờ</div>`,
};
const PAGES = { "web-1": "tiem-sach-mo", "web-2": "vuon-san-thuong", "web-3": "nguoi-tren-song" };

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 824 }, deviceScaleFactor: 1.6, reducedMotion: "reduce" });
await context.addInitScript(() => localStorage.setItem("locale", "vi"));
const canvas = await context.newPage();
const save = async (name, png, width) => {
  const webp = await canvas.evaluate(async ([source, wide]) => {
    const image = new Image();
    image.src = `data:image/png;base64,${source}`;
    await image.decode();
    const board = Object.assign(document.createElement("canvas"), { width: wide, height: Math.round(wide * image.height / image.width) });
    const pen = board.getContext("2d");
    pen.imageSmoothingQuality = "high";
    pen.drawImage(image, 0, 0, board.width, board.height);
    return board.toDataURL("image/webp", 0.82).split(",")[1];
  }, [png.toString("base64"), width]);
  await writeFile(`${OUT}/${name}.webp`, Buffer.from(webp, "base64"));
};
const page = await context.newPage();
for (const [name, html] of Object.entries(SCREENS)) {
  await page.setContent(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;700&display=swap"><style>${STYLE}</style>${html}`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await save(name, await page.screenshot(), 600);
}
await page.setViewportSize({ width: 1280, height: 800 });
for (const [name, id] of Object.entries(PAGES)) {
  await page.goto(`${site}/templates/${id}`);
  await page.waitForSelector(".pf-block");
  const box = await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((done) => setTimeout(done, 250)); }
    scrollTo(0, 0);
    await new Promise((done) => setTimeout(done, 400));
    const area = document.querySelector(".pf").getBoundingClientRect();
    return { x: area.x, y: area.y, width: area.width, height: Math.min(2900, area.height) };
  });
  await save(name, await page.screenshot({ clip: box, fullPage: true, animations: "disabled" }), 1000);
}
await browser.close();
