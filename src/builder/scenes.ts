// Mỗi tranh sống động nhờ vài vùng chuyển động nhẹ đặt lên ảnh gốc.
// Toạ độ tính theo tỉ lệ 0..1 của ảnh, gốc ở góc trên bên trái.

export const ACTIONS = {
  /** Đung đưa như vải, tóc, lá treo: phía trên đứng yên, phía dưới bay */
  hang: 0,
  /** Đung đưa như cây cỏ: phía dưới đứng yên, ngọn lay */
  grow: 1,
  /** Phồng nhẹ như hơi thở, chân đứng yên */
  breathe: 2,
  /** Lắc quanh điểm treo phía trên */
  swing: 3,
  /** Sáng lên, dịu xuống như lửa */
  glow: 4,
  /** Gợn nước */
  water: 5,
  /** Nhấp nhô cả vùng */
  bob: 6,
} as const;

export interface Region {
  do: keyof typeof ACTIONS;
  x: number;
  y: number;
  rx: number;
  ry: number;
  amount: number;
  speed?: number;
}

export type Weather = "none" | "fireflies" | "rain" | "dust" | "snow";

export interface Scene {
  regions: Region[];
  weather?: Weather;
  /** Cạnh của một ô pixel, tính theo điểm ảnh gốc, để tranh pixel không bị nhoè */
  pixel?: number;
}

export const MAX_REGIONS = 14;

/** Tranh mẫu có sẵn, vùng chuyển động được chỉnh riêng cho từng tranh */
export const ART_SCENES: Record<string, Scene> = {
  "/art/rung-dem.webp": {
    weather: "fireflies",
    regions: [
      { do: "hang", x: 0.815, y: 0.51, rx: 0.1, ry: 0.15, amount: 0.006, speed: 1.3 },
      { do: "breathe", x: 0.795, y: 0.47, rx: 0.09, ry: 0.2, amount: 0.012, speed: 1.6 },
      { do: "swing", x: 0.725, y: 0.545, rx: 0.036, ry: 0.082, amount: 0.05, speed: 1.4 },
      { do: "glow", x: 0.725, y: 0.545, rx: 0.13, ry: 0.2, amount: 0.34, speed: 1 },
      { do: "glow", x: 0.31, y: 0.443, rx: 0.045, ry: 0.07, amount: 0.7, speed: 0.8 },
      { do: "glow", x: 0.504, y: 0.496, rx: 0.04, ry: 0.06, amount: 0.7, speed: 1.2 },
      { do: "glow", x: 0.607, y: 0.623, rx: 0.04, ry: 0.06, amount: 0.7, speed: 0.9 },
      { do: "glow", x: 0.633, y: 0.426, rx: 0.035, ry: 0.055, amount: 0.7, speed: 1.1 },
      { do: "grow", x: 0.1, y: 0.75, rx: 0.3, ry: 0.32, amount: 0.006, speed: 0.8 },
      { do: "grow", x: 0.42, y: 0.72, rx: 0.12, ry: 0.12, amount: 0.004, speed: 1 },
      { do: "hang", x: 0.13, y: 0.1, rx: 0.2, ry: 0.2, amount: 0.004, speed: 0.7 },
      { do: "hang", x: 0.62, y: 0.13, rx: 0.2, ry: 0.13, amount: 0.004, speed: 0.6 },
    ],
  },
  "/art/nguoi-gac-rung.webp": {
    regions: [
      { do: "breathe", x: 0.54, y: 0.45, rx: 0.46, ry: 0.46, amount: 0.009, speed: 1.5 },
      { do: "hang", x: 0.7, y: 0.6, rx: 0.2, ry: 0.24, amount: 0.007, speed: 1.1 },
      { do: "hang", x: 0.33, y: 0.5, rx: 0.14, ry: 0.24, amount: 0.006, speed: 1.2 },
      { do: "swing", x: 0.31, y: 0.67, rx: 0.11, ry: 0.14, amount: 0.05, speed: 1.3 },
      { do: "glow", x: 0.31, y: 0.65, rx: 0.13, ry: 0.11, amount: 0.12, speed: 1 },
    ],
  },
  "/art/xuong-doc.webp": {
    regions: [
      { do: "hang", x: 0.51, y: 0.42, rx: 0.08, ry: 0.13, amount: 0.012, speed: 3.2 },
      { do: "bob", x: 0.38, y: 0.42, rx: 0.3, ry: 0.42, amount: 0.004, speed: 4 },
      { do: "bob", x: 0.73, y: 0.29, rx: 0.12, ry: 0.13, amount: 0.012, speed: 1.1 },
      { do: "water", x: 0.6, y: 0.92, rx: 0.6, ry: 0.13, amount: 0.004, speed: 2.4 },
      { do: "hang", x: 0.2, y: 0.09, rx: 0.12, ry: 0.13, amount: 0.012, speed: 1.8 },
      { do: "grow", x: 0.94, y: 0.25, rx: 0.1, ry: 0.28, amount: 0.006, speed: 1.4 },
    ],
  },
  "/art/pixel-giao-hang.webp": {
    weather: "rain",
    pixel: 4,
    regions: [
      { do: "hang", x: 0.255, y: 0.36, rx: 0.045, ry: 0.05, amount: 0.012, speed: 4 },
      { do: "hang", x: 0.56, y: 0.71, rx: 0.1, ry: 0.06, amount: 0.012, speed: 2 },
      { do: "water", x: 0.62, y: 0.43, rx: 0.2, ry: 0.07, amount: 0.006, speed: 2 },
      { do: "glow", x: 0.25, y: 0.7, rx: 0.12, ry: 0.16, amount: 0.16, speed: 0.6 },
      { do: "glow", x: 0.77, y: 0.84, rx: 0.06, ry: 0.09, amount: 0.4, speed: 1.4 },
      { do: "grow", x: 0.42, y: 0.35, rx: 0.12, ry: 0.12, amount: 0.006, speed: 1 },
    ],
  },
  "/art/son-mai.webp": {
    weather: "dust",
    regions: [
      { do: "bob", x: 0.585, y: 0.13, rx: 0.09, ry: 0.13, amount: 0.012, speed: 0.9 },
      { do: "bob", x: 0.52, y: 0.27, rx: 0.1, ry: 0.11, amount: 0.012, speed: 1.1 },
      { do: "glow", x: 0.81, y: 0.18, rx: 0.16, ry: 0.24, amount: 0.12, speed: 0.4 },
      { do: "water", x: 0.72, y: 0.82, rx: 0.26, ry: 0.2, amount: 0.003, speed: 1.2 },
      { do: "bob", x: 0.68, y: 0.83, rx: 0.08, ry: 0.07, amount: 0.005, speed: 1 },
    ],
  },
  "/art/so-phac-thao.webp": {
    regions: [
      { do: "breathe", x: 0.4, y: 0.35, rx: 0.08, ry: 0.32, amount: 0.012, speed: 1.4 },
      { do: "breathe", x: 0.88, y: 0.84, rx: 0.14, ry: 0.13, amount: 0.05, speed: 1.1 },
      { do: "hang", x: 0.62, y: 0.4, rx: 0.05, ry: 0.13, amount: 0.012, speed: 1.4 },
      { do: "hang", x: 0.47, y: 0.1, rx: 0.14, ry: 0.09, amount: 0.006, speed: 1.2 },
    ],
  },
  "/art/nha-may-code.webp": {
    regions: [
      { do: "glow", x: 0.51, y: 0.56, rx: 0.09, ry: 0.07, amount: 0.4, speed: 1.6 },
      { do: "glow", x: 0.39, y: 0.53, rx: 0.03, ry: 0.06, amount: 0.5, speed: 1 },
      { do: "glow", x: 0.645, y: 0.61, rx: 0.03, ry: 0.13, amount: 0.5, speed: 1.3 },
      { do: "glow", x: 0.53, y: 0.75, rx: 0.08, ry: 0.06, amount: 0.4, speed: 0.9 },
      { do: "swing", x: 0.56, y: 0.09, rx: 0.04, ry: 0.07, amount: 0.05, speed: 0.8 },
      { do: "bob", x: 0.28, y: 0.46, rx: 0.07, ry: 0.07, amount: 0.004, speed: 1.6 },
    ],
  },
  "/art/ap-phich-but-chi.webp": {
    regions: [
      { do: "bob", x: 0.21, y: 0.2, rx: 0.09, ry: 0.15, amount: 0.008, speed: 1.8 },
      { do: "bob", x: 0.82, y: 0.67, rx: 0.14, ry: 0.13, amount: 0.012, speed: 1.1 },
      { do: "water", x: 0.8, y: 0.85, rx: 0.24, ry: 0.13, amount: 0.004, speed: 1.4 },
      { do: "grow", x: 0.5, y: 0.13, rx: 0.13, ry: 0.2, amount: 0.006, speed: 1.2 },
    ],
  },
  "/art/nha-bao-cho-noi.webp": {
    regions: [
      { do: "bob", x: 0.26, y: 0.2, rx: 0.22, ry: 0.2, amount: 0.004, speed: 1.1 },
      { do: "breathe", x: 0.25, y: 0.58, rx: 0.17, ry: 0.36, amount: 0.006, speed: 1.4 },
      { do: "breathe", x: 0.68, y: 0.45, rx: 0.13, ry: 0.26, amount: 0.006, speed: 1.2 },
      { do: "bob", x: 0.42, y: 0.32, rx: 0.08, ry: 0.1, amount: 0.006, speed: 1 },
      { do: "bob", x: 0.91, y: 0.33, rx: 0.08, ry: 0.13, amount: 0.006, speed: 0.9 },
      { do: "water", x: 0.52, y: 0.44, rx: 0.16, ry: 0.07, amount: 0.004, speed: 1.6 },
    ],
  },
  "/art/san-benh-vien.webp": {
    weather: "dust",
    regions: [
      { do: "hang", x: 0.555, y: 0.5, rx: 0.05, ry: 0.13, amount: 0.012, speed: 1.4 },
      { do: "hang", x: 0.69, y: 0.47, rx: 0.04, ry: 0.12, amount: 0.012, speed: 1.2 },
      { do: "hang", x: 0.87, y: 0.45, rx: 0.045, ry: 0.13, amount: 0.012, speed: 1.3 },
      { do: "hang", x: 0.63, y: 0.12, rx: 0.24, ry: 0.2, amount: 0.004, speed: 0.9 },
      { do: "breathe", x: 0.65, y: 0.65, rx: 0.06, ry: 0.2, amount: 0.006, speed: 1.4 },
      { do: "breathe", x: 0.77, y: 0.65, rx: 0.06, ry: 0.2, amount: 0.006, speed: 1.1 },
      { do: "grow", x: 0.9, y: 0.88, rx: 0.12, ry: 0.13, amount: 0.006, speed: 1 },
    ],
  },
  "/art/nha-ong.webp": {
    regions: [
      { do: "grow", x: 0.52, y: 0.18, rx: 0.07, ry: 0.16, amount: 0.008, speed: 1.1 },
      { do: "grow", x: 0.55, y: 0.44, rx: 0.07, ry: 0.13, amount: 0.006, speed: 1 },
      { do: "grow", x: 0.28, y: 0.76, rx: 0.06, ry: 0.13, amount: 0.008, speed: 1.2 },
      { do: "swing", x: 0.595, y: 0.225, rx: 0.025, ry: 0.05, amount: 0.05, speed: 1.2 },
      { do: "swing", x: 0.417, y: 0.4, rx: 0.02, ry: 0.05, amount: 0.05, speed: 1 },
    ],
  },
  "/art/sinh-vien.webp": {
    regions: [
      { do: "hang", x: 0.4, y: 0.62, rx: 0.14, ry: 0.2, amount: 0.008, speed: 3 },
      { do: "hang", x: 0.21, y: 0.66, rx: 0.08, ry: 0.14, amount: 0.008, speed: 3.4 },
      { do: "bob", x: 0.5, y: 0.13, rx: 0.07, ry: 0.1, amount: 0.012, speed: 1.6 },
      { do: "bob", x: 0.21, y: 0.17, rx: 0.05, ry: 0.06, amount: 0.012, speed: 1.2 },
      { do: "bob", x: 0.565, y: 0.32, rx: 0.05, ry: 0.06, amount: 0.012, speed: 1.4 },
      { do: "bob", x: 0.735, y: 0.58, rx: 0.05, ry: 0.06, amount: 0.012, speed: 1.1 },
      { do: "hang", x: 0.86, y: 0.18, rx: 0.2, ry: 0.28, amount: 0.005, speed: 1.2 },
      { do: "grow", x: 0.9, y: 0.88, rx: 0.12, ry: 0.14, amount: 0.006, speed: 1.4 },
    ],
  },
  "/art/marketing.webp": {
    regions: [
      { do: "bob", x: 0.64, y: 0.23, rx: 0.17, ry: 0.23, amount: 0.01, speed: 1.3 },
      { do: "hang", x: 0.88, y: 0.33, rx: 0.06, ry: 0.09, amount: 0.008, speed: 1.8 },
      { do: "bob", x: 0.45, y: 0.5, rx: 0.2, ry: 0.14, amount: 0.008, speed: 0.9 },
      { do: "grow", x: 0.98, y: 0.4, rx: 0.05, ry: 0.09, amount: 0.006, speed: 1.2 },
    ],
  },
  "/art/nhiep-anh.webp": {
    regions: [
      { do: "glow", x: 0.7, y: 0.39, rx: 0.2, ry: 0.24, amount: 0.14, speed: 0.5 },
      { do: "water", x: 0.62, y: 0.62, rx: 0.4, ry: 0.13, amount: 0.003, speed: 0.8 },
      { do: "breathe", x: 0.23, y: 0.62, rx: 0.08, ry: 0.14, amount: 0.005, speed: 1.4 },
      { do: "grow", x: 0.13, y: 0.78, rx: 0.18, ry: 0.26, amount: 0.008, speed: 1.3 },
      { do: "grow", x: 0.4, y: 0.84, rx: 0.14, ry: 0.18, amount: 0.006, speed: 1.1 },
      { do: "bob", x: 0.69, y: 0.32, rx: 0.12, ry: 0.05, amount: 0.008, speed: 0.9 },
    ],
  },
  "/art/luat.webp": {
    regions: [
      { do: "hang", x: 0.2, y: 0.14, rx: 0.24, ry: 0.2, amount: 0.004, speed: 0.9 },
      { do: "swing", x: 0.135, y: 0.5, rx: 0.06, ry: 0.12, amount: 0.04, speed: 0.9 },
      { do: "swing", x: 0.31, y: 0.5, rx: 0.06, ry: 0.12, amount: 0.04, speed: 1.1 },
      { do: "hang", x: 0.67, y: 0.48, rx: 0.04, ry: 0.08, amount: 0.008, speed: 1.6 },
    ],
  },
  "/art/kinh-te.webp": {
    regions: [
      { do: "glow", x: 0.155, y: 0.19, rx: 0.1, ry: 0.14, amount: 0.12, speed: 0.5 },
      { do: "water", x: 0.62, y: 0.62, rx: 0.28, ry: 0.2, amount: 0.002, speed: 0.9 },
      { do: "grow", x: 0.1, y: 0.88, rx: 0.18, ry: 0.2, amount: 0.007, speed: 1.1 },
      { do: "grow", x: 0.9, y: 0.85, rx: 0.16, ry: 0.22, amount: 0.007, speed: 1.3 },
    ],
  },
  "/art/dau-bep.webp": {
    regions: [
      { do: "glow", x: 0.5, y: 0.72, rx: 0.17, ry: 0.15, amount: 0.3, speed: 3.2 },
      { do: "grow", x: 0.52, y: 0.27, rx: 0.08, ry: 0.22, amount: 0.012, speed: 1.2 },
      { do: "swing", x: 0.165, y: 0.06, rx: 0.06, ry: 0.1, amount: 0.03, speed: 1 },
      { do: "swing", x: 0.535, y: 0.05, rx: 0.06, ry: 0.09, amount: 0.03, speed: 1.2 },
      { do: "swing", x: 0.93, y: 0.09, rx: 0.06, ry: 0.13, amount: 0.03, speed: 0.9 },
      { do: "water", x: 0.73, y: 0.62, rx: 0.1, ry: 0.12, amount: 0.004, speed: 1.4 },
      { do: "breathe", x: 0.27, y: 0.5, rx: 0.15, ry: 0.32, amount: 0.005, speed: 2.2 },
    ],
  },
  "/art/lop-hoc.webp": {
    weather: "dust",
    regions: [
      { do: "bob", x: 0.75, y: 0.26, rx: 0.09, ry: 0.1, amount: 0.012, speed: 1.4 },
      { do: "bob", x: 0.84, y: 0.31, rx: 0.06, ry: 0.06, amount: 0.012, speed: 1.7 },
      { do: "bob", x: 0.72, y: 0.4, rx: 0.1, ry: 0.07, amount: 0.01, speed: 1.2 },
      { do: "hang", x: 0.55, y: 0.25, rx: 0.14, ry: 0.22, amount: 0.004, speed: 0.9 },
      { do: "bob", x: 0.65, y: 0.65, rx: 0.1, ry: 0.09, amount: 0.005, speed: 1.5 },
      { do: "grow", x: 0.08, y: 0.85, rx: 0.16, ry: 0.2, amount: 0.006, speed: 1.1 },
      { do: "grow", x: 0.85, y: 0.93, rx: 0.18, ry: 0.13, amount: 0.006, speed: 1.2 },
    ],
  },
  "/art/rua-dam-lay.webp": {
    weather: "fireflies",
    regions: [
      { do: "swing", x: 0.285, y: 0.64, rx: 0.03, ry: 0.06, amount: 0.04, speed: 1.3 },
      { do: "glow", x: 0.285, y: 0.64, rx: 0.1, ry: 0.15, amount: 0.35, speed: 1 },
      { do: "breathe", x: 0.53, y: 0.5, rx: 0.2, ry: 0.26, amount: 0.004, speed: 0.8 },
      { do: "water", x: 0.9, y: 0.52, rx: 0.05, ry: 0.18, amount: 0.005, speed: 2.6 },
      { do: "water", x: 0.62, y: 0.88, rx: 0.36, ry: 0.12, amount: 0.004, speed: 1.2 },
      { do: "glow", x: 0.3, y: 0.1, rx: 0.1, ry: 0.14, amount: 0.1, speed: 0.4 },
      { do: "hang", x: 0.1, y: 0.12, rx: 0.14, ry: 0.2, amount: 0.004, speed: 0.7 },
    ],
  },
  "/art/hanh-tinh.webp": {
    weather: "dust",
    regions: [
      { do: "grow", x: 0.12, y: 0.4, rx: 0.13, ry: 0.24, amount: 0.008, speed: 0.9 },
      { do: "glow", x: 0.12, y: 0.42, rx: 0.14, ry: 0.2, amount: 0.2, speed: 0.9 },
      { do: "grow", x: 0.57, y: 0.56, rx: 0.08, ry: 0.14, amount: 0.008, speed: 1.1 },
      { do: "glow", x: 0.57, y: 0.58, rx: 0.08, ry: 0.12, amount: 0.25, speed: 1.2 },
      { do: "glow", x: 0.79, y: 0.78, rx: 0.08, ry: 0.1, amount: 0.25, speed: 1 },
      { do: "bob", x: 0.27, y: 0.66, rx: 0.1, ry: 0.2, amount: 0.005, speed: 3 },
      { do: "hang", x: 0.2, y: 0.53, rx: 0.06, ry: 0.06, amount: 0.012, speed: 3.4 },
    ],
  },
  "/art/dem-long-den.webp": {
    regions: [
      { do: "bob", x: 0.84, y: 0.06, rx: 0.06, ry: 0.09, amount: 0.012, speed: 0.8 },
      { do: "bob", x: 0.75, y: 0.29, rx: 0.06, ry: 0.09, amount: 0.012, speed: 1 },
      { do: "bob", x: 0.59, y: 0.38, rx: 0.05, ry: 0.07, amount: 0.012, speed: 0.9 },
      { do: "bob", x: 0.65, y: 0.26, rx: 0.05, ry: 0.07, amount: 0.012, speed: 1.1 },
      { do: "water", x: 0.5, y: 0.6, rx: 0.3, ry: 0.16, amount: 0.003, speed: 1.2 },
      { do: "breathe", x: 0.73, y: 0.88, rx: 0.05, ry: 0.1, amount: 0.006, speed: 1.4 },
    ],
  },
  "/art/web/cua-so.webp": {
    weather: "dust",
    regions: [
      { do: "hang", x: 0.42, y: 0.44, rx: 0.11, ry: 0.08, amount: 0.006, speed: 1.6 },
      { do: "bob", x: 0.72, y: 0.18, rx: 0.07, ry: 0.05, amount: 0.012, speed: 1.1 },
      { do: "breathe", x: 0.76, y: 0.54, rx: 0.07, ry: 0.08, amount: 0.006, speed: 1.3 },
      { do: "hang", x: 0.1, y: 0.1, rx: 0.12, ry: 0.1, amount: 0.004, speed: 0.9 },
    ],
  },
};

/** Kiểu chuyển động cho ảnh người dùng tự tải lên */
export const ART_MOTIONS: { value: string; label: string; scene?: Scene }[] = [
  { value: "", label: "Theo tranh mẫu" },
  { value: "still", label: "Đứng yên" },
  { value: "breathe", label: "Nhân vật thở nhẹ", scene: { regions: [{ do: "breathe", x: 0.5, y: 0.5, rx: 0.42, ry: 0.5, amount: 0.012, speed: 1.5 }] } },
  { value: "wind", label: "Gió thổi", scene: { regions: [{ do: "grow", x: 0.25, y: 0.5, rx: 0.4, ry: 0.55, amount: 0.006, speed: 1.1 }, { do: "grow", x: 0.75, y: 0.5, rx: 0.4, ry: 0.55, amount: 0.006, speed: 0.9 }], weather: "dust" } },
  { value: "water", label: "Mặt nước phía dưới", scene: { regions: [{ do: "water", x: 0.5, y: 0.95, rx: 0.9, ry: 0.35, amount: 0.004, speed: 1.8 }] } },
  { value: "light", label: "Ánh sáng lung linh", scene: { regions: [{ do: "glow", x: 0.5, y: 0.5, rx: 0.6, ry: 0.6, amount: 0.14, speed: 0.6 }] } },
  { value: "fireflies", label: "Đom đóm", scene: { regions: [], weather: "fireflies" } },
  { value: "rain", label: "Mưa rơi", scene: { regions: [], weather: "rain" } },
  { value: "snow", label: "Tuyết rơi", scene: { regions: [], weather: "snow" } },
];

export const FRAME_MOTIONS = [
  { value: "", label: "Đứng yên" },
  { value: "float", label: "Khung bồng bềnh" },
  { value: "sway", label: "Khung đung đưa như treo tường" },
  { value: "drift", label: "Ảnh trôi chậm trong khung" },
];

export function sceneFor(src: string, motion: string): Scene | undefined {
  if (motion === "still") return undefined;
  return ART_MOTIONS.find((item) => item.value === motion)?.scene ?? ART_SCENES[src];
}
