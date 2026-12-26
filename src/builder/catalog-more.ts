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
  // ── Sản phẩm ───────────────────────────────────────────────────────
  projects: ["mosaic:Ô lớn có chữ trên ảnh", "zoom*:Ảnh lớn dần khi cuộn", "stories*:Tự chuyển như story", "slats*:Nan dọc mở rộng", "ring*:Vòng quay 3D", "pinned*:Ảnh ghim, chữ trôi", "drift*:Hai hàng trôi ngược", "ledger:Sổ mục lục", "desk*:Ảnh rải trên bàn", "posters:Áp phích"],
  gallery: ["slow*:Trình chiếu chậm", "salon:Tường tranh nhiều khung", "film*:Cuộn phim", "turns*:Từng ô lật ảnh", "lens*:Kính lúp", "columns*:Ba cột trôi lệch", "honeycomb:Tổ ong", "arches:Hàng cửa vòm", "book*:Lật album", "puzzle*:Ghép hình", "viewer:Bấm để xem lớn"],
  casestudy: ["cover:Trên nền ảnh lớn", "notes:Giấy ghi chú", "pinned*:Ảnh ghim, chữ hiện dần", "dossier:Tập hồ sơ", "turn*:Tự chuyển từng phần"],
  video: ["theater*:Rạp tắt đèn", "tv:Tivi cũ", "strip:Xếp dọc xen kẽ"],
  beforeafter: ["wiper*:Tự gạt qua lại", "peek*:Soi qua ô tròn", "turn*:Lật mặt sau"],
  layers: ["arch*:Nhìn qua cửa vòm", "round*:Nhìn qua ô tròn"],
  // ── Uy tín ─────────────────────────────────────────────────────────
  testimonials: ["notes*:Giấy ghim lật phật", "texting*:Đang nhắn tin", "giant*:Câu khổng lồ chạy ngang", "shuffle*:Xấp thẻ tự đảo", "press:Cột báo", "drum*:Trống xoay dọc"],
  certificates: ["stamps:Tem bưu chính", "seals*:Con dấu toả sáng", "fan*:Xoè trên tay", "clipboard:Bảng kẹp giấy", "run*:Chạy ngang"],
  awards: ["podium*:Bục nhận giải", "ribbons*:Hoa hồng ruy băng", "credits*:Danh sách cuối phim", "spots*:Đèn sân khấu", "big:Tên giải khổ lớn", "plaques*:Bảng đồng loé sáng"],
  logos: ["slots*:Ô tự đổi logo", "orbit*:Xoay thành vòng", "stickers:Nhãn dán", "sentence:Viết thành một câu", "wave*:Gợn sóng"],
};
