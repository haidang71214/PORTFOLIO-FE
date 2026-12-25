import { useGetAddressQuery } from "@/store/queries/site";

/** Địa chỉ chỉ mở được trong máy hoặc trong nhà, người khác không vào được */
export const isLocal = (address: string) => /^https?:\/\/(localhost|127\.|192\.168\.|10\.|\[::1\]|[^/:]+\.localhost)/.test(address);

/** Địa chỉ người ngoài mở được: quản trị viên đã điền thì dùng, chưa thì lấy địa chỉ đang mở */
export function useSiteAddress() {
  const { data } = useGetAddressQuery();
  return data || window.location.origin;
}
