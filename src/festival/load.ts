import { BASE_URL } from "@/constants";
import type { FestivalChoices } from "./dates";

/** Lựa chọn của quản trị viên. Máy chủ không trả lời thì dùng ngày mặc định, web vẫn mở bình thường */
export async function loadFestivals(): Promise<FestivalChoices> {
  try {
    const response = await fetch(`${BASE_URL}/site/festivals`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(3000) });
    return response.ok ? (await response.json()).data ?? {} : {};
  } catch {
    return {};
  }
}
