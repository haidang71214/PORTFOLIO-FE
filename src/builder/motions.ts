import type { Block } from "./types";
import { blockType } from "./catalog";

// Nút Animation: mỗi loại khối đứng yên có một cách chuyển động riêng, hợp với nội dung của nó.
// Mọi thứ chạy bằng Web Animations trên phần tử có sẵn, không sửa cấu trúc khối.

const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.5, 0.64, 1)";
type Frames = PropertyIndexedKeyframes;
interface Stage {
  root: HTMLElement;
  title: HTMLElement[];
  /** Các mục ngang hàng: thẻ, dòng, nhãn */
  items: HTMLElement[];
  pictures: HTMLElement[];
  words: HTMLElement[];
  play: (element: Element, frames: Frames, options: KeyframeAnimationOptions) => void;
  count: (element: HTMLElement, delay: number) => void;
}
type Motion = (stage: Stage) => void;

const visible = (element: HTMLElement) => element.offsetWidth > 0 && element.offsetHeight > 0;
const all = (root: HTMLElement, selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(visible);
/** Bỏ phần tử nằm trong một phần tử khác cũng được chọn, để không chuyển động chồng hai lần */
const outer = (elements: HTMLElement[]) => elements.filter((element) => !elements.some((other) => other !== element && other.contains(element)));

/** Nhóm có nhiều con ngang hàng nhất trong khối */
function findItems(root: HTMLElement): HTMLElement[] {
  let best: HTMLElement[] = [];
  for (const parent of all(root, "ul, ol, dl, tbody, [class*=grid], [class*=cards], [class*=row], div")) {
    const children = (Array.from(parent.children) as HTMLElement[]).filter((child) => visible(child) && !child.matches("h1, h2, br, script"));
    const alike = children.filter((child) => child.tagName === children[0].tagName && child.className === children[0].className);
    if (alike.length >= 2 && alike.length > best.length && !best.some((item) => item.contains(parent))) best = children;
  }
  return best.slice(0, 40);
}

// ── Cách vào chung ────────────────────────────────────────────────────
const wipeUp = ({ title, play }: Stage, delay = 0) => title.forEach((element) =>
  play(element, { clipPath: ["inset(0 -10% 100% -10%)", "inset(-20% -10% -20% -10%)"], transform: ["translateY(0.5em)", "none"] }, { duration: 800, delay, easing: OUT }));
const readIn = ({ words, play }: Stage, delay = 120) => words.forEach((element, index) =>
  play(element, { clipPath: ["inset(-10% 100% -10% 0)", "inset(-10% -2% -10% 0)"], opacity: [0.2, 1] }, { duration: 900, delay: delay + index * 110, easing: OUT }));
const bob = ({ play }: Stage, elements: HTMLElement[], far = 7, turn = 0.5) => elements.forEach((element, index) => {
  // Hàng ngang rất dài thì gần như không nghiêng, để hai đầu không chênh nhau
  const tilt = Math.min(turn, 260 / Math.max(1, element.offsetWidth)) * (index % 2 ? 1 : -1);
  play(element, { transform: [`translateY(${-far}px) rotate(${tilt}deg)`, `translateY(${far}px) rotate(${-tilt}deg)`] },
    { duration: 3400 + (index % 5) * 420, delay: 900 - index * 610, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
});

/** Sau khi vào chỗ, một gợn sóng nhỏ lâu lâu chạy qua các mục */
const ripple = ({ play }: Stage, elements: HTMLElement[], far = 6, after = 1800) => elements.forEach((element, index) =>
  play(element, { transform: ["none", `translateY(${-far}px)`, "none", "none"], offset: [0, 0.1, 0.22, 1] }, { duration: 5200, delay: after + index * 130, iterations: Infinity, easing: "ease-in-out" }));

const MOTIONS = {
  /** Ảnh kéo màn mở ra rồi trôi rất chậm, chữ trồi lên */
  curtain: (s) => {
    wipeUp(s, 150); readIn(s, 420);
    s.pictures.forEach((picture) => {
      s.play(picture, { clipPath: ["inset(0 0 100% 0 round 24px)", "inset(0 0 0 0 round 0px)"] }, { duration: 1200, easing: OUT });
      s.play(picture, { transform: ["scale(1)", "scale(1.045)"] }, { duration: 9000, delay: 1000, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
    });
  },
  /** Đọc tới đâu hiện tới đó */
  read: (s) => { wipeUp(s); readIn(s); bob(s, s.pictures, 6); },
  /** Số đếm từ 0 lên */
  count: (s) => {
    wipeUp(s);
    s.items.forEach((item, index) => {
      s.play(item, { transform: ["translateY(24px)", "none"], opacity: [0, 1] }, { duration: 600, delay: index * 90, easing: OUT });
      s.count(item, 150 + index * 90);
    });
    if (!s.items.length) s.count(s.root, 150);
    ripple(s, s.items, 5);
  },
  /** Nhãn nảy ra từng cái rồi nhấp nhô như nổi trên nước */
  float: (s) => {
    wipeUp(s);
    s.items.forEach((item, index) => s.play(item, { transform: ["scale(0.6)", "none"], opacity: [0, 1] }, { duration: 520, delay: 80 + index * 45, easing: SPRING }));
    bob(s, s.items, 4, 0.6);
  },
  /** Từng chặng nối nhau từ trên xuống, như đường kẻ đang vẽ */
  trail: (s) => {
    wipeUp(s);
    s.items.forEach((item, index) => s.play(item, { clipPath: ["inset(0 -4% 100% -12%)", "inset(-6% -4% -6% -12%)"], transform: ["translateY(-18px)", "none"] }, { duration: 760, delay: 120 + index * 240, easing: OUT }));
    ripple(s, s.items, 5, 2400);
  },
  /** Chia bài: thẻ bay từ một chồng ra đúng chỗ */
  deal: (s) => {
    wipeUp(s);
    const [first] = s.items;
    if (!first) return bob(s, s.pictures);
    const from = first.getBoundingClientRect();
    const zoom = from.width / first.offsetWidth || 1;
    s.items.forEach((item, index) => {
      const box = item.getBoundingClientRect();
      s.play(item, { transform: [`translate(${(from.left - box.left) / zoom}px, ${(from.top - box.top) / zoom + 40}px) rotate(${index % 2 ? 7 : -6}deg)`, "none"], opacity: [0, 1, 1] }, { duration: 820, delay: index * 95, easing: OUT });
    });
    bob(s, s.items, 5, 0.35);
  },
  /** Ảnh treo trên tường, gió thổi qua thì lay */
  hang: (s) => {
    wipeUp(s);
    const things = s.pictures.length > 1 ? s.pictures : s.items.length ? s.items : s.pictures;
    things.forEach((picture, index) => {
      s.play(picture, { transform: ["perspective(900px) rotateX(-70deg)", "perspective(900px) rotateX(14deg)", "none"], opacity: [0, 1, 1], transformOrigin: ["50% 0", "50% 0", "50% 0"] }, { duration: 1100, delay: index * 120, easing: OUT });
      s.play(picture, { transform: ["rotate(-0.9deg)", "rotate(0.9deg)"], transformOrigin: ["50% 0", "50% 0"] }, { duration: 3200 + (index % 4) * 500, delay: 1100 - index * 700, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
    });
  },
  /** Mở toang từ giữa ra hai bên */
  doors: (s) => {
    wipeUp(s);
    s.pictures.forEach((picture, index) => s.play(picture, { clipPath: ["inset(0 50% 0 50%)", "inset(0 0 0 0)"], transform: ["scale(1.06)", "none"] }, { duration: 1100, delay: 100 + index * 160, easing: OUT }));
    readIn(s, 360);
    bob(s, s.pictures, 5, 0.25);
  },
  /** Lời nói bật ra so le hai bên */
  speak: (s) => {
    wipeUp(s);
    (s.items.length ? s.items : s.words).forEach((item, index) => s.play(item, { transform: [`translateX(${index % 2 ? 60 : -60}px) rotate(${index % 2 ? 3 : -3}deg) scale(0.9)`, "none"], opacity: [0, 1] }, { duration: 760, delay: 120 + index * 190, easing: SPRING }));
    bob(s, s.items, 4, 0.4);
  },
  /** Đóng dấu xuống giấy */
  stamp: (s) => {
    wipeUp(s);
    s.items.forEach((item, index) => s.play(item, { transform: ["scale(1.7) rotate(-9deg)", "scale(0.96) rotate(1deg)", "none"], opacity: [0, 1, 1], offset: [0, 0.6, 1] }, { duration: 560, delay: 160 + index * 210, easing: "cubic-bezier(0.5, 0, 0.3, 1)" }));
    bob(s, s.items, 3, 0.5);
  },
  /** Làn sóng chạy qua cả hàng, lặp lại */
  wave: (s) => {
    wipeUp(s);
    s.items.forEach((item, index) => s.play(item, { transform: ["none", "translateY(-10px) scale(1.04)", "none", "none"], offset: [0, 0.09, 0.2, 1] }, { duration: 4200, delay: 500 + index * 110, iterations: Infinity, easing: "ease-in-out" }));
  },
  /** Từng dòng gõ ra */
  type: (s) => {
    wipeUp(s);
    const lines = s.items.length ? s.items : s.words;
    lines.forEach((line, index) => s.play(line, { clipPath: ["inset(0 100% 0 0)", "inset(0 -2% 0 0)"] }, { duration: 520, delay: 150 + index * 170, easing: `steps(${Math.min(40, Math.max(8, line.textContent?.length ?? 8))}, end)` }));
    if (!lines.length) all(s.root, "pre, code").slice(0, 1).forEach((code) => s.play(code, { clipPath: ["inset(0 0 100% 0)", "inset(0 0 0 0)"] }, { duration: 1800, easing: "steps(18, end)" }));
    ripple(s, s.items, 3, 2600);
  },
  /** Mảnh giấy rơi xuống bàn, mỗi mảnh một góc */
  scatter: (s) => {
    wipeUp(s);
    const things = s.pictures.length > 1 ? s.pictures : s.items;
    things.forEach((item, index) => s.play(item, { transform: [`translate(${((index * 47) % 160) - 80}px, -160px) rotate(${((index * 61) % 70) - 35}deg) scale(1.15)`, "none"], opacity: [0, 1, 1] }, { duration: 900, delay: index * 130, easing: OUT }));
    bob(s, things, 3, 0.8);
  },
  /** Lật như trang sách */
  flip: (s) => {
    wipeUp(s);
    const things = s.items.length ? s.items : s.pictures;
    things.forEach((item, index) => s.play(item, { transform: ["perspective(1200px) rotateY(-95deg)", "perspective(1200px) rotateY(10deg)", "none"], transformOrigin: ["0 50%", "0 50%", "0 50%"], opacity: [0, 1, 1] }, { duration: 900, delay: 80 + index * 140, easing: OUT }));
    bob(s, things, 5, 0.4);
  },
  /** Từng khung hình sáng lên theo thứ tự, như chiếu phim */
  frames: (s) => {
    wipeUp(s);
    const things = s.items.length ? s.items : s.pictures;
    things.forEach((item, index) => s.play(item, { filter: ["brightness(2.6) saturate(0)", "brightness(1) saturate(1)"], opacity: [0, 1], transform: ["scale(1.05)", "none"] }, { duration: 620, delay: 120 + index * 260, easing: OUT }));
    ripple(s, things, 7, 2600);
  },
  /** Gấp ra từng nếp */
  unfold: (s) => {
    wipeUp(s);
    s.items.forEach((item, index) => s.play(item, { transform: ["perspective(900px) rotateX(-85deg)", "none"], transformOrigin: ["50% 0", "50% 0"], opacity: [0, 1] }, { duration: 620, delay: 90 + index * 120, easing: OUT }));
    ripple(s, s.items, 4);
  },
  /** Nút gọi mời: lâu lâu lắc nhẹ một cái */
  beckon: (s) => {
    wipeUp(s); readIn(s);
    const buttons = outer(all(s.root, "a, button")).slice(0, 10);
    buttons.forEach((button, index) => {
      s.play(button, { transform: ["translateY(26px) scale(0.9)", "none"], opacity: [0, 1] }, { duration: 620, delay: 240 + index * 90, easing: SPRING });
      s.play(button, { transform: ["none", "rotate(-2.4deg) scale(1.05)", "rotate(2.4deg) scale(1.05)", "none", "none"], offset: [0, 0.05, 0.1, 0.16, 1] }, { duration: 5200, delay: 1600 + index * 260, iterations: Infinity, easing: "ease-in-out" });
    });
  },
  /** Tên trang trượt vào, các mục của menu thả xuống từng cái, rồi lâu lâu gợn nhẹ */
  menu: (s) => {
    const name = all(s.root, "nav > strong");
    const links = all(s.root, "nav li, nav > button");
    name.forEach((element) => s.play(element, { transform: ["translateX(-36px)", "none"], opacity: [0, 1] }, { duration: 700, easing: OUT }));
    links.forEach((element, index) => s.play(element, { transform: ["translateY(-30px)", "none"], opacity: [0, 1] }, { duration: 620, delay: 160 + index * 90, easing: SPRING }));
    ripple(s, links.length ? links : name, 5, 2400);
  },
  /** Đường kẻ chạy từ trái sang phải */
  line: (s) => (Array.from(s.root.children) as HTMLElement[]).filter(visible).forEach((element) => s.play(element, { clipPath: ["inset(0 100% 0 0)", "inset(0 0 0 0)"] }, { duration: 1400, easing: OUT })),
  /** Cả hình bồng bềnh */
  drift: (s) => {
    const things = outer(all(s.root, "svg, img, .pf-pic")).slice(0, 3);
    things.forEach((item) => s.play(item, { transform: ["scale(0.9)", "none"], opacity: [0, 1] }, { duration: 800, easing: SPRING }));
    bob(s, things, 9, 0.8);
  },
} satisfies Record<string, Motion>;

/** Loại khối nào chuyển động kiểu gì, kèm lời mô tả cho người dùng */
const BY_TYPE: Record<string, [motion: keyof typeof MOTIONS, says: string]> = {
  hero: ["curtain", "Ảnh kéo màn mở ra rồi trôi chậm, chữ trồi lên."],
  intro: ["read", "Chữ hiện dần theo dòng đọc."],
  stats: ["count", "Số đếm từ 0 lên."],
  metrics: ["count", "Số đếm từ 0 lên."],
  cta: ["beckon", "Nút lâu lâu lắc nhẹ mời bấm."],
  skills: ["float", "Nhãn nảy ra rồi nhấp nhô như nổi trên nước."],
  experience: ["trail", "Từng chặng nối nhau hiện ra."],
  education: ["trail", "Từng chặng nối nhau hiện ra."],
  services: ["deal", "Thẻ được chia ra từ một chồng."],
  projects: ["deal", "Thẻ được chia ra từ một chồng."],
  gallery: ["hang", "Ảnh treo trên tường, gió thổi thì lay."],
  casestudy: ["doors", "Ảnh mở ra từ giữa sang hai bên."],
  video: ["doors", "Khung phim mở ra từ giữa sang hai bên."],
  beforeafter: ["doors", "Ảnh mở ra từ giữa sang hai bên."],
  layers: ["curtain", "Tranh kéo màn mở ra rồi trôi chậm."],
  testimonials: ["speak", "Lời nhận xét bật ra so le hai bên."],
  certificates: ["stamp", "Từng chứng chỉ được đóng dấu xuống."],
  awards: ["stamp", "Từng giải thưởng được đóng dấu xuống."],
  logos: ["wave", "Làn sóng chạy qua hàng logo."],
  techstack: ["wave", "Làn sóng chạy qua các công nghệ."],
  code: ["type", "Code được gõ ra từng dòng."],
  articles: ["flip", "Bài viết lật mở như trang sách."],
  chart: ["read", "Chữ hiện dần theo dòng đọc."],
  interview: ["speak", "Lời nhận xét bật ra so le hai bên."],
  route: ["trail", "Từng chặng nối nhau hiện ra."],
  screens: ["doors", "Ảnh mở ra từ giữa sang hai bên."],
  research: ["unfold", "Từng mục gấp mở ra."],
  moodboard: ["scatter", "Từng mảnh rơi xuống bàn."],
  showreel: ["doors", "Khung phim mở ra từ giữa sang hai bên."],
  character: ["flip", "Thẻ nhân vật lật mở."],
  process: ["frames", "Từng bước sáng lên theo thứ tự."],
  games: ["flip", "Hộp game lật mở rồi nhấp nhô."],
  storyboard: ["frames", "Từng khung sáng lên như chiếu phim."],
  text: ["read", "Chữ hiện dần theo dòng đọc."],
  quote: ["read", "Chữ hiện dần theo dòng đọc."],
  faq: ["unfold", "Từng câu hỏi gấp mở ra."],
  table: ["type", "Từng dòng của bảng hiện ra."],
  contact: ["beckon", "Các cách liên hệ nảy lên, lâu lâu lắc nhẹ."],
  social: ["beckon", "Các nút nảy lên, lâu lâu lắc nhẹ."],
  cv: ["beckon", "Nút lâu lâu lắc nhẹ mời bấm."],
  menu: ["menu", "Tên trang trượt vào, từng mục thả xuống."],
  divider: ["line", "Dải kẻ chạy từ trái sang phải."],
  footer: ["read", "Chữ hiện dần theo dòng đọc."],
  custom: ["drift", "Hình hiện ra rồi bồng bềnh."],
};
export const motionSays = (type: string) => BY_TYPE[type]?.[1];

/** Khối này động hay đứng yên: chọn riêng cho khối, rồi tới chọn cho cả trang, rồi tới mẫu khối */
export function isAnimated(block: Block, page?: string): { on: boolean; born: boolean } {
  const born = !!blockType(block.type)?.variants.find((item) => item.id === block.variant)?.animated;
  const chosen = block.props.animate || page;
  return { born, on: chosen === "on" || (chosen !== "off" && born) };
}

const NUMBER = /\d+(?:[.,]\d+)*/;

/** Chạy chuyển động của một loại khối. Trả về hàm dừng, trả mọi thứ về như cũ */
export function playMotion(type: string, root: HTMLElement): () => void {
  const animations: Animation[] = [];
  const timers = new Set<number>();
  const restore: (() => void)[] = [];
  const title = all(root, "h1, h2").slice(0, 1);
  const found = findItems(root).filter((item) => !item.contains(title[0] ?? null));
  const pictures = outer(all(root, ".pf-pic, .pf-art, img, iframe")).filter((picture) => picture.offsetWidth > 60).slice(0, 14);
  const words = outer(all(root, "p, blockquote, h3")).filter((word) => !found.some((item) => item.contains(word))).slice(0, 14);
  const motion = BY_TYPE[type]?.[0] ?? "read";
  // Chỉ có một mục thì chính các dòng chữ của nó chuyển động
  const rows = outer(all(root, "li, tr, article, details, dl > div")).filter((row) => !row.contains(title[0] ?? null)).slice(0, 40);
  const items = found.length || motion === "read" || motion === "curtain" ? found : words.length ? words : rows;
  let running = true;
  const moved = new Set<Element>();
  const stage: Stage = {
    root, title, items, pictures, words,
    // Cộng thêm vào dáng có sẵn của phần tử, nên ảnh đang nghiêng vẫn nghiêng
    play: (element, frames, options) => {
      moved.add(element);
      // Chữ nằm trong dòng thì trình duyệt bỏ qua transform
      if (frames.transform && element instanceof HTMLElement && getComputedStyle(element).display === "inline") {
        const { display, maxWidth } = element.style;
        Object.assign(element.style, { display: "inline-block", maxWidth: "100%" });
        restore.push(() => Object.assign(element.style, { display, maxWidth }));
      }
      const { transform, transformOrigin, ...rest } = frames;
      const { offset, ...others } = rest;
      const timing: KeyframeAnimationOptions = { fill: options.iterations === Infinity ? "none" : "backwards", ...options };
      if (transform) animations.push(element.animate({ transform, ...(transformOrigin && { transformOrigin }), ...(offset && { offset }) }, { ...timing, composite: "add" }));
      if (Object.keys(others).length) animations.push(element.animate(rest, timing));
    },
    count: (element, delay) => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (walker.nextNode()) if (NUMBER.test((walker.currentNode as Text).data)) nodes.push(walker.currentNode as Text);
      const [node] = nodes;
      if (!node) return;
      const full = node.data;
      const found = NUMBER.exec(full)![0];
      const separator = /^\d{1,3}([.,]\d{3})+$/.exec(found)?.[1][0] ?? "";
      const decimals = separator ? 0 : (/[.,](\d+)$/.exec(found)?.[1].length ?? 0);
      const goal = Number(separator ? found.replaceAll(separator, "") : found.replace(",", "."));
      const comma = !separator && found.includes(",");
      let shown = full;
      const write = (text: string) => { if (node.data === shown) { shown = text; node.data = text; } };
      restore.push(() => write(full));
      const start = performance.now() + delay;
      const step = (now: number) => {
        if (!running) return;
        const part = Math.min(1, Math.max(0, (now - start) / 1500));
        if (part === 1) return write(full);
        const value = (goal * (1 - (1 - part) ** 4)).toFixed(decimals);
        write(full.replace(found, separator ? value.replace(/\B(?=(\d{3})+$)/g, separator) : comma ? value.replace(".", ",") : value));
        timers.add(requestAnimationFrame(step));
      };
      write(full.replace(found, "0"));
      timers.add(requestAnimationFrame(step));
    },
  };
  MOTIONS[motion](stage);
  // Mẫu không có ảnh hay đoạn văn mà chuyển động này cần thì các dòng của nó gấp mở ra, để nút bật lên luôn thấy khác
  if (![...moved].some((element) => !title.includes(element as HTMLElement))) {
    const rest = [found, rows, outer(all(root, "p, h3, a, button, strong, span")).slice(0, 14)].find((group) => group.length) ?? [];
    MOTIONS.unfold({ ...stage, title: [], items: rest });
  }
  // Ra khỏi màn hình thì nghỉ
  const observer = new IntersectionObserver(([entry]) => animations.forEach((animation) => {
    if (animation.playState === "finished") return;
    if (entry.isIntersecting) animation.play(); else animation.pause();
  }), { rootMargin: "80px" });
  observer.observe(root);
  return () => {
    running = false;
    observer.disconnect();
    timers.forEach(cancelAnimationFrame);
    animations.forEach((animation) => animation.cancel());
    restore.forEach((undo) => undo());
  };
}
