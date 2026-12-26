/** Các mẫu thêm sau, cách viết như catalog.ts: "id:Tên" là mẫu thường, "id*:Tên" là mẫu có chuyển động */
export const MORE_VARIANTS: Record<string, string[]> = {
  // ── Mở đầu ─────────────────────────────────────────────────────────
  hero: ["magazine:Bìa tạp chí", "window*:Ô cửa mở ra", "runner*:Tên chạy sau ảnh", "torch*:Soi đèn tìm tranh", "letters*:Chữ rơi vào chỗ", "taped:Ảnh dán băng dính", "strips*:Tranh ghép từ sáu dải", "postcard:Bưu thiếp", "sunrise*:Ảnh mọc sau tên", "curtain*:Màn sân khấu", "inkname*:Tranh nằm trong chữ", "terminal*:Dòng lệnh tự gõ", "index:Mục lục lớn"],
  intro: ["letter:Lá thư tay", "bigfirst:Câu đầu khổ lớn", "reveal*:Ảnh vén màn", "underline*:Gạch chân tự vẽ", "wheel*:Thông tin xoay vòng", "badge*:Thẻ đeo đung đưa"],
  stats: ["bubbles*:Bong bóng nổi", "flap*:Bảng giờ tàu lật chữ", "ticker*:Con số chạy ngang", "tickets:Cuống vé", "sentence:Viết thành một câu", "stamps*:Đóng dấu", "cube*:Khối lập phương xoay"],
  cta: ["ticker*:Lời mời chạy ngang", "ticket:Vé xé", "envelope*:Phong bì mở ra", "seal*:Con dấu xoay", "path*:Nét vẽ dẫn tới nút", "chat:Tin nhắn"],
  // ── Nghề nghiệp ────────────────────────────────────────────────────
  skills: ["pile*:Rơi thành đống", "radar*:Mạng nhện", "knobs*:Núm vặn", "stars*:Chòm sao", "keys*:Bàn phím", "books:Gáy sách", "equalizer*:Cột nhạc", "patches:Huy hiệu vải"],
  experience: ["stairs*:Bậc thang", "train*:Tuyến tàu", "chapters:Từng chương sách", "zigzag*:So le hai bên", "folders:Kẹp hồ sơ", "years*:Năm lớn đổi theo cuộn", "receipt*:Cuộn giấy in ra", "now:Nhấn vào việc hiện tại"],
  education: ["diploma:Tấm bằng", "notebook:Trang vở", "pile*:Chồng sách", "board*:Bảng phấn", "table:Chữ lớn ba cột", "route*:Đường uốn lượn"],
  services: ["menu:Thực đơn", "sweep*:Dòng đổi màu khi chạm", "tabs:Chọn để xem", "tags*:Thẻ giá đung đưa", "belt*:Băng chuyền", "doors*:Cánh cửa mở", "bento:Ô lớn ô nhỏ", "fan*:Xoè như bài"],
};
