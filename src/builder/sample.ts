import type { PortfolioData } from "./types";

// Dữ liệu ví dụ, chỉ dùng cho ảnh xem thử trong danh mục và chợ mẫu
export const SAMPLE_DATA: PortfolioData = {
  owner: {
    username: "Trần Minh Khuê",
    email: "minhkhue@example.com",
    images_url: null,
    major: "it",
    title: "Kỹ sư phần mềm",
    bio: "Tôi xây các ứng dụng web chạy nhanh và dễ dùng cho đội nhỏ.",
    github: "https://github.com/example",
    linkedin: "https://linkedin.com/in/example",
    website: "https://example.com",
    location: "Đà Nẵng",
  },
  skills: [
    { id: "1", name: "TypeScript", level: 90, category: "Frontend" },
    { id: "2", name: "React", level: 85, category: "Frontend" },
    { id: "3", name: "NestJS", level: 75, category: "Backend" },
    { id: "4", name: "MySQL", level: 70, category: "Backend" },
    { id: "5", name: "Docker", level: 60, category: "Vận hành" },
    { id: "6", name: "Figma", level: 55, category: "Thiết kế" },
  ],
  experiences: [
    { id: "1", company_name: "Công ty Sông Hàn", position: "Kỹ sư phần mềm", start_date: "2024-03-01", end_date: null, description: "Phụ trách trang đặt hàng và hệ thống thanh toán." },
    { id: "2", company_name: "Studio Mây", position: "Lập trình viên", start_date: "2022-06-01", end_date: "2024-02-01", description: "Làm website cho cửa hàng và quán cà phê." },
    { id: "3", company_name: "Trường Bách khoa", position: "Trợ giảng", start_date: "2021-01-01", end_date: "2022-05-01", description: "Hướng dẫn thực hành lập trình web." },
  ],
  certificates: [
    { id: "1", name: "Kiến trúc hệ thống cơ bản", organization: "Trung tâm A", issue_date: "2025-05-01", credential_url: null, image_url: null },
    { id: "2", name: "Tiếng Anh B2", organization: "Trung tâm B", issue_date: "2024-08-01", credential_url: null, image_url: null },
    { id: "3", name: "Quản lý dự án", organization: "Trung tâm C", issue_date: "2023-02-01", credential_url: null, image_url: null },
  ],
  projects: [
    { id: "1", title: "Sổ chi tiêu", description: "Ứng dụng ghi chi tiêu cho gia đình, dùng được khi mất mạng.", thumbnail: "/art/kinh-te.webp", demo_url: "https://example.com", github_url_fe: "https://github.com/example", github_url_be: null, images: [], tech: ["React", "NestJS"] },
    { id: "2", title: "Bản đồ quán quen", description: "Lưu và chia sẻ quán ăn yêu thích với bạn bè.", thumbnail: "/art/pho-hoi-an.webp", demo_url: "https://example.com", github_url_fe: null, github_url_be: null, images: [], tech: ["Next.js"] },
    { id: "3", title: "Lịch lớp học", description: "Xếp lịch dạy và báo cho học viên qua email.", thumbnail: "/art/sinh-vien.webp", demo_url: null, github_url_fe: null, github_url_be: null, images: [], tech: ["TypeScript", "MySQL"] },
    { id: "4", title: "Kho ảnh cưới", description: "Trang giao ảnh cho khách của studio.", thumbnail: "/art/nhiep-anh.webp", demo_url: null, github_url_fe: null, github_url_be: null, images: [], tech: ["React"] },
  ],
  articles: [
    { id: "1", title: "Chợ nổi và những người ở lại", summary: "Phóng sự về các gia đình vẫn sống trên sông.", content_url: "https://example.com", publisher_name: "Báo Địa phương", category: "Phóng sự", published_at: "2025-10-12", thumbnail_url: "/art/nha-bao-cho-noi.webp" },
    { id: "2", title: "Một ngày ở xưởng gốm", summary: "Người thợ già kể chuyện giữ nghề.", content_url: "https://example.com", publisher_name: "Tạp chí Làng nghề", category: "Văn hoá", published_at: "2025-07-02", thumbnail_url: "/art/so-phac-thao.webp" },
    { id: "3", title: "Lớp học buổi tối", summary: "Lớp xoá mù chữ bên cảng cá.", content_url: "https://example.com", publisher_name: "Báo Địa phương", category: "Giáo dục", published_at: "2025-03-20", thumbnail_url: "/art/pixel-giao-hang.webp" },
  ],
  achievements: [
    { id: "1", title: "Tăng doanh thu kênh online", description: "Sắp xếp lại danh mục và giá.", metric_value: "32", metric_unit: "%", achieved_at: "2025-06-01", organization: "Công ty Sông Hàn" },
    { id: "2", title: "Giảm chi phí kho", description: "Gộp ba kho nhỏ thành một.", metric_value: "18", metric_unit: "%", achieved_at: "2024-11-01", organization: "Công ty Sông Hàn" },
    { id: "3", title: "Mở điểm bán mới", description: "Khảo sát và mở trong một năm.", metric_value: "6", metric_unit: "điểm", achieved_at: "2024-02-01", organization: "Studio Mây" },
  ],
  research: [
    { id: "1", title: "Thói quen mua sắm sau 9 giờ tối", organization: "Nhóm nghiên cứu độc lập", summary: "Khảo sát người mua hàng online tại ba thành phố.", file_url: null, published_at: "2025-04-01" },
    { id: "2", title: "Giá thuê mặt bằng khu trung tâm", organization: "Công ty Sông Hàn", summary: "So sánh giá thuê theo từng tuyến phố.", file_url: null, published_at: "2024-09-01" },
  ],
};
