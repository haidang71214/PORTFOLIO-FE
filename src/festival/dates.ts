// Ngày lễ tính theo giờ Việt Nam. Tết và Trung thu theo âm lịch, tính theo trăng và mặt trời ở múi giờ +7.

export type FestivalId = "tet-duong" | "tet-nguyen-dan" | "trung-thu" | "giang-sinh";
export interface FestivalChoice { enabled: boolean; before: number; days: number }
export type FestivalChoices = Partial<Record<FestivalId, FestivalChoice>>;
/** Ngày tính bằng số ngày từ 1/1/1970, để cộng trừ không vướng múi giờ */
type Day = number;
export interface FestivalTime { id: FestivalId; day: Day; from: Day; to: Day; year: number }

const DAY_MS = 86_400_000;
const VN_MS = 7 * 3_600_000;
export const dayOf = (year: number, month: number, date: number): Day => Date.UTC(year, month - 1, date) / DAY_MS;
export const vnDay = (now: number): Day => Math.floor((now + VN_MS) / DAY_MS);
/** Thời điểm bắt đầu một ngày ở Việt Nam */
export const vnMidnight = (day: Day): number => day * DAY_MS - VN_MS;
export const dateOf = (day: Day): Date => new Date(day * DAY_MS);

// ── Âm lịch ───────────────────────────────────────────────────────────
const EPOCH_JD = 2440588; // Số ngày Julius của 1/1/1970
const RAD = Math.PI / 180;

/** Ngày có trăng non thứ k kể từ 1/1/1900, theo công thức Meeus */
function newMoon(k: number): Day {
  const t = k / 1236.85;
  const m = (359.2242 + 29.10535608 * k - 0.0000333 * t * t) * RAD;
  const moon = (306.0253 + 385.81691806 * k + 0.0107306 * t * t) * RAD;
  const f = (21.2964 + 390.67050646 * k - 0.0016528 * t * t) * RAD;
  const mean = 2415020.75933 + 29.53058868 * k + 0.0001178 * t * t + 0.00033 * Math.sin((166.56 + 132.87 * t - 0.009173 * t * t) * RAD);
  const shift = (0.1734 - 0.000393 * t) * Math.sin(m) + 0.0021 * Math.sin(2 * m) - 0.4068 * Math.sin(moon) + 0.0161 * Math.sin(2 * moon)
    - 0.0004 * Math.sin(3 * moon) + 0.0104 * Math.sin(2 * f) - 0.0051 * Math.sin(m + moon) - 0.0074 * Math.sin(m - moon) + 0.0004 * Math.sin(2 * f + m)
    - 0.0004 * Math.sin(2 * f - m) - 0.0006 * Math.sin(2 * f + moon) + 0.001 * Math.sin(2 * f - moon) + 0.0005 * Math.sin(2 * moon + m);
  const delta = -0.000278 + 0.000265 * t + 0.000262 * t * t;
  return Math.floor(mean + shift - delta + 0.5 + 7 / 24) - EPOCH_JD;
}

/** Mặt trời đang ở cung nào trong 12 cung, lúc bắt đầu ngày đó ở Việt Nam */
function sunSign(day: Day): number {
  const t = (day + EPOCH_JD - 0.5 - 7 / 24 - 2451545) / 36525;
  const m = (357.5291 + 35999.0503 * t - 0.0001559 * t * t) * RAD;
  const long = 280.46645 + 36000.76983 * t + 0.0003032 * t * t + (1.9146 - 0.004817 * t) * Math.sin(m) + 0.019993 * Math.sin(2 * m) + 0.00029 * Math.sin(3 * m);
  return Math.floor((((long % 360) + 360) % 360) / 30);
}

const moonIndex = (day: Day) => Math.floor((day + EPOCH_JD - 2415021.076998695) / 29.530588853);

/** Ngày đầu của tháng Một âm (tháng 11), tháng luôn chứa Đông chí */
function eleventhMonth(year: number): Day {
  const start = newMoon(moonIndex(dayOf(year, 12, 31)));
  return sunSign(start) >= 9 ? newMoon(moonIndex(dayOf(year, 12, 31)) - 1) : start;
}

/** Ngày dương của một ngày âm. Không tính tháng nhuận, vì hai lễ ở đây không rơi vào tháng nhuận */
export function lunarDay(year: number, month: number, date: number): Day {
  const from = month < 11 ? eleventhMonth(year - 1) : eleventhMonth(year);
  const to = month < 11 ? eleventhMonth(year) : eleventhMonth(year + 1);
  const first = moonIndex(from + 14);
  let ahead = (month + 1) % 12;
  if (to - from > 365) {
    // Năm nhuận: tháng đầu tiên mà mặt trời không sang cung mới
    let leap = 1;
    while (leap < 14 && sunSign(newMoon(first + leap)) !== sunSign(newMoon(first + leap + 1))) leap += 1;
    if (ahead >= leap) ahead += 1;
  }
  return newMoon(first + ahead) + date - 1;
}

// ── Các dịp lễ ────────────────────────────────────────────────────────
export const FESTIVALS: { id: FestivalId; name: string; day: (year: number) => Day; usual: FestivalChoice }[] = [
  { id: "tet-duong", name: "Tết Dương lịch", day: (year) => dayOf(year, 1, 1), usual: { enabled: true, before: 1, days: 2 } },
  { id: "tet-nguyen-dan", name: "Tết Nguyên đán", day: (year) => lunarDay(year, 1, 1), usual: { enabled: true, before: 1, days: 2 } },
  { id: "trung-thu", name: "Trung thu", day: (year) => lunarDay(year, 8, 15), usual: { enabled: true, before: 1, days: 2 } },
  { id: "giang-sinh", name: "Giáng sinh", day: (year) => dayOf(year, 12, 25), usual: { enabled: true, before: 1, days: 2 } },
];

/** Dịp lễ gần nhất sắp tới, để xem thử */
export function comingFestival(now: number): FestivalTime {
  return FESTIVALS.map(({ id }) => nextTime(id, {}, now)).sort((one, other) => one.from - other.from)[0];
}

export const choiceOf = (id: FestivalId, choices: FestivalChoices) => ({ ...FESTIVALS.find((item) => item.id === id)!.usual, ...choices[id] });

/** Lần gần nhất chưa qua của một dịp lễ */
export function nextTime(id: FestivalId, choices: FestivalChoices, now: number): FestivalTime {
  const festival = FESTIVALS.find((item) => item.id === id)!;
  const { before, days } = choiceOf(id, choices);
  const today = vnDay(now);
  const thisYear = dateOf(today).getUTCFullYear();
  const times = [thisYear, thisYear + 1, thisYear + 2].map((year) => {
    const day = festival.day(year);
    return { id, day, from: day - before, to: day - before + days - 1, year };
  });
  return times.find((time) => time.to >= today)!;
}

export function activeFestival(choices: FestivalChoices, now: number): FestivalTime | null {
  const today = vnDay(now);
  return FESTIVALS.filter((item) => choiceOf(item.id, choices).enabled).map((item) => nextTime(item.id, choices, now)).find((time) => time.from <= today) ?? null;
}
