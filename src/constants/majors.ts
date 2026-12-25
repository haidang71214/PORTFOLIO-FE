/** Ngành lưu trong tài khoản, dùng chung cho đăng ký, tài khoản và quản trị */
export const MAJORS = [
  ["it", "Công nghệ thông tin"],
  ["designer", "Thiết kế, mỹ thuật"],
  ["journalist", "Báo chí, viết lách"],
  ["economics", "Kinh tế, tài chính"],
  ["other", "Ngành khác"],
] as const;

export type Major = (typeof MAJORS)[number][0];
export const majorName = (value?: string | null) => MAJORS.find(([key]) => key === value)?.[1] ?? "Ngành khác";
