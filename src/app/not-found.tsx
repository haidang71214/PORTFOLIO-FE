import Link from "next/link";

export default function NotFound() {
  return (
    <div className="st"><div className="st-wrap st-page">
      <div className="st-empty">
        <h1>Trang này không có ở đây</h1>
        <p className="st-lead">Link có thể gõ thiếu chữ, hoặc chủ trang đã đổi địa chỉ.</p>
        <div className="st-row"><Link href="/" className="st-btn st-main">Về trang chủ</Link><Link href="/templates" className="st-btn">Xem kho mẫu</Link></div>
      </div>
    </div></div>
  );
}
