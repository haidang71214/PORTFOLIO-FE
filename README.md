# Portfolio (web)

Trang web ghép portfolio từ những khối nhỏ, viết bằng [Next.js](https://nextjs.org) 16. API nằm ở repo `portfolio_backend`.

## Chạy trên máy

Cần Node.js 22 trở lên và backend đang chạy ở http://localhost:3000 (xem README của `portfolio_backend`, gồm cả cách cài MySQL, Redis và Keycloak).

```bash
npm ci
cp .env.example .env.local   # rồi điền giá trị
npm run dev -- -p 8080
```

Mở http://localhost:8080. Phải dùng cổng 8080, vì backend chỉ nhận yêu cầu từ địa chỉ này khi chạy trên máy.

Chạy bản đã build:

```bash
npm run build
npx next start -p 8080
```

## Biến môi trường

| Tên | Dùng để |
|---|---|
| `NEXT_PUBLIC_BASE_URL` | Địa chỉ backend, ví dụ http://localhost:3000 |
| `NEXT_PUBLIC_ACCESS_TOKEN` | Tên khoá lưu token đăng nhập |
| `NEXT_PUBLIC_USER_INFOR` | Tên khoá lưu thông tin người dùng |
| `NEXT_PUBLIC_ADMIN_HOSTS` | Các tên miền dành cho trang quản trị |

Các biến này nằm trong code gửi tới trình duyệt, nên đừng để mật khẩu ở đây. Đổi giá trị xong phải build lại.

## Đăng nhập

Web không nói chuyện trực tiếp với Keycloak, mọi việc đăng ký và đăng nhập đều đi qua backend. Khi backend có cài email, đăng ký cần thêm mã gửi tới email. Trên máy chưa cài email thì bỏ qua bước này.

## Thư mục

- `src/app`: các trang
- `src/builder`: trình ghép trang, các khối và trò dạo phố
- `src/store`: gọi API
- `src/i18n`: tiếng Việt là khoá, bản dịch ở `en.ts` và `zh.ts`
- `src/festival`: giao diện ngày lễ

## Kiểm tra

GitHub Actions chạy `tsc` và `next build` cho mỗi pull request và mỗi lần đẩy lên `master`.
