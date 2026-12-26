// Chụp ảnh các mẫu có sẵn cho kho mẫu và trang chủ, mỗi ngôn ngữ một bộ.
// Chạy lại khi thêm mẫu hoặc sửa khối, lúc web đang mở:
//   npx -p playwright node scripts/template-posters.mjs http://localhost:8080 [id mẫu...]
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const [site = "http://localhost:8080", ...only] = process.argv.slice(2);
const SIZE = [640, 704];

const browser = await chromium.launch();
async function shoot(lang) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await context.addInitScript((value) => { localStorage.setItem("locale", value); localStorage.setItem("theme", "light"); }, lang);
  // Chặn ảnh cũ để thẻ tự vẽ trang thật
  await context.route("**/art/mau/**", (route) => route.abort());
  const page = await context.newPage();
  const canvas = await context.newPage();
  await page.goto(`${site}/templates`);
  await page.waitForSelector(".st-tpl");
  while (await page.locator(".st-more").count()) await page.locator(".st-more").evaluate((button) => button.click());
  await mkdir(`public/art/mau/${lang}`, { recursive: true });
  for (const card of await page.locator(".st-tpl").all()) {
    const id = (await card.locator("xpath=./h3/a").getAttribute("href")).split("/").pop();
    // Mẫu quản trị viên thêm vào có id dài, không chụp vì nội dung còn đổi
    if (/^[0-9a-f-]{36}$/.test(id)) continue;
    if (only.length && !only.includes(id)) continue;
    await card.scrollIntoViewIfNeeded();
    const picture = card.locator("span.st-tpl-pic");
    await picture.locator(".pf").waitFor();
    await picture.evaluate(async (element) => {
      await new Promise((done) => setTimeout(done, 500));
      await document.fonts.ready;
      await Promise.all([...element.querySelectorAll("img")].map((image) => image.decode().catch(() => {})));
    });
    const png = (await picture.screenshot({ animations: "disabled" })).toString("base64");
    const webp = await canvas.evaluate(async ([source, width, height]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${source}`;
      await image.decode();
      const board = Object.assign(document.createElement("canvas"), { width, height });
      const pen = board.getContext("2d");
      pen.imageSmoothingQuality = "high";
      pen.drawImage(image, 0, 0, width, height);
      return board.toDataURL("image/webp", 0.8).split(",")[1];
    }, [png, ...SIZE]);
    await writeFile(`public/art/mau/${lang}/${id}.webp`, Buffer.from(webp, "base64"));
  }
  await context.close();
  console.log(lang, "xong");
}
await Promise.all(["vi", "en", "zh"].map(shoot));
await browser.close();
