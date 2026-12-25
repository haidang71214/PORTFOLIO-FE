"use client";

import { useState } from "react";
import { Loader2 } from "@/components/site/icons";
import { Modal } from "@/components/site/Modal";
import { useForgotPasswordMutation } from "@/store/queries/auth";
import { errorMessage } from "@/utils/errorMessage";

export default function ForgotPasswordModal({ onClose }: { onClose: () => void }) {
  const [send, { isLoading, isSuccess }] = useForgotPasswordMutation();
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState("");
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setProblem("");
    try {
      await send({ email: email.trim() }).unwrap();
    } catch (error) {
      setProblem(errorMessage(error, "Chưa gửi được email, bạn thử lại nhé"));
    }
  };
  if (isSuccess) return (
    <Modal title="Xem hộp thư của bạn" onClose={onClose}>
      <p>Link đặt lại mật khẩu đã gửi tới <strong>{email}</strong>. Nếu chưa thấy, bạn xem cả mục thư rác.</p>
      <button type="button" className="st-btn" onClick={onClose}>Đóng</button>
    </Modal>
  );
  return (
    <Modal title="Đặt lại mật khẩu" onClose={onClose}>
      <form className="st-form" onSubmit={submit}>
        <p className="st-muted">Nhập email đã đăng ký, bạn sẽ nhận được link đặt mật khẩu mới.</p>
        <label className="st-field"><span>Email</span><input className="st-input" type="email" name="email" required maxLength={100} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        {problem && <p className="st-error" role="alert">{problem}</p>}
        <button type="submit" className="st-btn st-main" disabled={isLoading}>{isLoading && <Loader2 size={18} className="st-spin" />}Gửi link</button>
      </form>
    </Modal>
  );
}
