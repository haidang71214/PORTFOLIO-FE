/** Câu báo lỗi của server, viết cho người dùng đọc */
export function errorMessage(error: unknown, fallback = "Chưa làm được, bạn thử lại nhé"): string {
  const data = (error as { data?: { message?: unknown } })?.data?.message;
  const text = Array.isArray(data) ? data[0] : data;
  return typeof text === "string" && text ? text : fallback;
}
