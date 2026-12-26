// Ngân sách hiệu ứng của cả trang. Mỗi hiệu ứng chạy liên tục (tranh sống, tranh nhiều lớp) phải xin chỗ ở đây,
// nên trang có bao nhiêu khối động thì máy cũng chỉ vẽ vài hiệu ứng cùng lúc.

type Start = () => () => void;
interface Request { start: Start; stop?: () => void }

const requests: Request[] = [];
let slowTimes = 0;

/** Máy ít bộ nhớ, ít nhân, hoặc người dùng bật tiết kiệm dữ liệu */
export function weakDevice(): boolean {
  const info = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (info.deviceMemory ?? 8) <= 4 || (info.hardwareConcurrency ?? 8) <= 4 || Boolean(info.connection?.saveData);
}

const limit = () => slowTimes || weakDevice() ? 1 : 2;

function fill() {
  let running = requests.filter((item) => item.stop).length;
  for (const item of requests) {
    if (running >= limit()) return;
    if (item.stop) continue;
    item.stop = item.start();
    running += 1;
  }
}

/** Chạy hiệu ứng khi còn chỗ. Trả về hàm để dừng và nhường chỗ */
export function runEffect(start: Start): () => void {
  const request: Request = { start };
  requests.push(request);
  fill();
  return () => {
    requests.splice(requests.indexOf(request), 1);
    request.stop?.();
    fill();
  };
}

const WARM_UP = 10;
const WINDOW = 24;
const SLOW_MS = 48;

/**
 * Gọi mỗi khung hình. Khi máy không theo kịp (dưới khoảng 20 hình một giây) thì báo để hiệu ứng tự giảm.
 * Hai lần báo trong một trang thì các hiệu ứng nặng sau đó đứng yên luôn.
 */
export function watchPace(onSlow: () => void): (now: number) => void {
  let last = 0;
  let skip = WARM_UP;
  let total = 0;
  let frames = 0;
  return (now) => {
    const gap = now - last;
    last = now;
    // Thẻ vừa được mở lại thì khoảng cách rất dài, không phải do máy chậm
    if (gap > 1000) { skip = WARM_UP; total = frames = 0; return; }
    if (skip > 0) { skip -= 1; return; }
    total += gap;
    frames += 1;
    if (frames < WINDOW) return;
    const slow = total / frames > SLOW_MS;
    total = frames = 0;
    if (!slow) return;
    slowTimes += 1;
    onSlow();
  };
}

export const tooSlow = () => slowTimes >= 2;

const SETTLE_MS = 140;
let scrolledAt = -SETTLE_MS;
// capture để bắt cả khung cuộn bên trong trình ghép
if (typeof window !== "undefined") window.addEventListener("scroll", () => { scrolledAt = performance.now(); }, { capture: true, passive: true });

export const isScrolling = () => performance.now() - scrolledAt < SETTLE_MS;

/** Làm việc nặng khi người xem đã dừng cuộn. Trả về hàm để huỷ */
export function afterScroll(work: () => void): () => void {
  let timer = 0;
  const check = () => {
    const left = SETTLE_MS - (performance.now() - scrolledAt);
    if (left > 0) timer = window.setTimeout(check, left);
    else work();
  };
  check();
  return () => window.clearTimeout(timer);
}
