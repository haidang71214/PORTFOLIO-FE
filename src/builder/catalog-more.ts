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
  // ── Theo ngành ─────────────────────────────────────────────────────
  techstack: ["periodic*:Bảng tuần hoàn", "spines:Gáy sách trên kệ", "circuit*:Mạch điện chạy", "boot*:Màn hình khởi động", "belts*:Băng chuyền nhiều hàng", "names:Tên khổ lớn"],
  code: ["lit*:Sáng từng dòng", "windows:Cửa sổ xếp chồng", "printout:Giấy in liên tục", "big:Khổ lớn trên nền màu"],
  articles: ["front:Trang nhất", "pressrun*:Báo mới ra lò", "headlines:Tít lớn, ảnh đổi theo", "covers:Bìa tạp chí", "broadcast*:Bản tin truyền hình", "line*:Phơi trên dây"],
  metrics: ["odometer*:Số lăn", "rings*:Vòng tròn đầy dần", "giant:Số khổ lớn", "balloons*:Bay cao theo số", "peaks*:Đường lên đỉnh", "scoreboard*:Bảng tỉ số", "billboard*:Biển số đổi lượt"],
  research: ["pages:Trang giấy", "drawer:Ngăn thẻ thư viện", "marker*:Bút dạ quang", "findings*:Tự chuyển từng bài"],
  moodboard: ["pins:Ghim trên bảng", "afloat*:Ảnh trôi lơ lửng", "paint*:Sơn chảy xuống", "cards:Thẻ màu", "blend*:Dải màu chuyển động"],
  showreel: ["slate*:Bảng đập cảnh", "cutlist*:Dải cảnh chạy vào", "beam*:Đèn chiếu"],
  character: ["card:Thẻ bài", "entrance*:Bước ra ánh đèn", "select*:Màn chọn nhân vật", "passport:Hộ chiếu"],
  process: ["easel*:Tranh tự hoàn thiện", "sheets*:Tách từng lớp", "slices:Ghép từng lát", "stairs:Bậc thang", "peel*:Cuộn để hoàn thiện"],
  games: ["start*:Màn hình bắt đầu", "flow*:Bìa lật 3D", "discs*:Đĩa game quay", "cartridge:Băng game", "marathon*:Bìa chạy ngang"],
  storyboard: ["comic:Trang truyện tranh", "reel*:Dải khung chạy ngang", "flip*:Sổ lật", "unroll*:Mở dần khi cuộn"],
  // ── Nội dung ───────────────────────────────────────────────────────
  text: ["letter:Thư tay", "dropcap:Chữ đầu khổ lớn", "newsprint:Ba cột báo", "chalk:Bảng phấn", "typed*:Máy đánh chữ", "rising*:Từng đoạn trồi lên", "crawl*:Chữ trôi vào xa"],
  quote: ["full:Kín nền màu", "speech:Bong bóng thoại", "postcard:Bưu thiếp", "wave*:Chữ gợn sóng", "orbit*:Chữ chạy vòng tròn", "fill*:Tô đậm dần", "neon*:Đèn neon", "run*:Câu chạy ngang"],
  faq: ["chat*:Hỏi đáp như nhắn tin", "flip*:Thẻ lật", "pick:Câu hỏi bên trái", "big:Câu hỏi khổ lớn", "notes:Thẻ ghi chú", "auto*:Tự mở lần lượt"],
  table: ["cards:Mỗi dòng một thẻ", "receipt:Hoá đơn", "menu:Thực đơn quán", "departures*:Bảng giờ tàu", "lit*:Sáng lần lượt"],
  // ── Liên hệ ────────────────────────────────────────────────────────
  contact: ["envelope*:Thư ra khỏi phong bì", "postcard:Bưu thiếp có tem", "big:Email khổ lớn", "ringing*:Điện thoại đang reo", "compose:Cửa sổ soạn thư", "run*:Email chạy ngang", "lanyard*:Thẻ đeo đung đưa"],
  social: ["run*:Tên chạy ngang", "stickers:Nhãn dán", "orbit*:Xoay thành vòng", "dock*:Thanh phóng to", "tiles:Thẻ có địa chỉ", "tree:Cây liên kết"],
  cv: ["paper*:Trang giấy trồi lên", "folder:Bìa hồ sơ", "cover:Kín nền màu", "pulse*:Nút lan sóng", "ring*:Chữ chạy quanh nút"],
  // ── Bố cục ─────────────────────────────────────────────────────────
  divider: ["zigzag:Răng cưa", "scallop:Viền ren", "stitch*:Đường chỉ may", "beads*:Hạt nảy", "stars*:Hàng sao lấp lánh", "pulse*:Nhịp tim", "tape*:Băng dán chéo"],
  menu: ["tabs:Thẻ hồ sơ", "fold:Nút mở menu", "read*:Vạch theo tiến độ đọc"],
  footer: ["run*:Tên chạy ngang", "stars*:Trời sao", "top:Nút lên đầu trang", "sign:Chữ ký", "block:Khối màu lớn"],
};
