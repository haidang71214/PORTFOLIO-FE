"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/site/Modal";
import { useForgotPasswordMutation, useResetPasswordMutation } from "@/store/queries/auth";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";
import { PasswordField } from "./fields";

/** Hai bước: xin mã qua email, rồi nhập mã cùng mật khẩu mới */
export default function ForgotPasswordModal({ onClose }: { onClose: () => void }) {
  const t = useT();
  const [send, { isLoading: sending }] = useForgotPasswordMutation();
  const [reset, { isLoading: saving }] = useResetPasswordMutation();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [problem, setProblem] = useState("");

  const sendCode = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setProblem("");
    try {
      await send({ email: email.trim() }).unwrap();
      if (sent) toast.success(t("Đã gửi mã mới"));
      setSent(true);
    } catch (error) {
      setProblem(errorMessage(error, t("Chưa gửi được email, bạn thử lại nhé")));
    }
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setProblem("");
    try {
      await reset({ email: email.trim(), resetToken: code.trim(), newPassWord: password }).unwrap();
      toast.success(t("Đã đổi mật khẩu, bạn đăng nhập lại nhé"));
      onClose();
    } catch (error) {
      setProblem(errorMessage(error, t("Chưa đổi được mật khẩu, bạn thử lại nhé")));
    }
  };

  if (sent) return (
    <Modal title={t("Nhập mã trong email")} onClose={onClose}>
      <form className="st-form" onSubmit={save}>
        <p className="st-muted">{t("Nếu {} có tài khoản, mã đã được gửi tới đó và dùng được trong 15 phút. Chưa thấy thì bạn xem cả mục thư rác.", email.trim())}</p>
        <label className="st-field"><span>{t("Mã trong email")}</span><input className="st-input" name="code" required maxLength={12} autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} value={code} onChange={(event) => setCode(event.target.value)} /></label>
        <PasswordField label={t("Mật khẩu mới")} name="password" required minLength={6} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        {problem && <p className="st-error" role="alert">{problem}</p>}
        <button type="submit" className="st-btn st-main" disabled={saving}>{saving && <Loader2 size={18} className="st-spin" />}{t("Đổi mật khẩu")}</button>
        <button type="button" className="st-link" disabled={sending} onClick={() => void sendCode()}>{t("Gửi lại mã")}</button>
      </form>
    </Modal>
  );
  return (
    <Modal title={t("Đặt lại mật khẩu")} onClose={onClose}>
      <form className="st-form" onSubmit={sendCode}>
        <p className="st-muted">{t("Nhập email đã đăng ký, bạn sẽ nhận được mã để đặt mật khẩu mới.")}</p>
        <label className="st-field"><span>{t("Email")}</span><input className="st-input" type="email" name="email" required maxLength={100} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        {problem && <p className="st-error" role="alert">{problem}</p>}
        <button type="submit" className="st-btn st-main" disabled={sending}>{sending && <Loader2 size={18} className="st-spin" />}{t("Gửi mã")}</button>
      </form>
    </Modal>
  );
}
