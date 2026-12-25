import { redirect } from "next/navigation";

/** Trang cũ đã gộp vào phần Dữ liệu hồ sơ */
export default function OldPage() {
  redirect("/manager/portfolio?muc=theme");
}
