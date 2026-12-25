"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/site/Modal";
import { MAJORS } from "@/constants/majors";
import { useLoginMutation, useRegisterMutation } from "@/store/queries/auth";
import type { RegisterRequest } from "@/types";
import { PasswordField } from "./fields";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

export default function RegisterModal({ onClose, onSwitchToLogin }: { onClose: () => void; onSwitchToLogin?: () => void }) {
  const t = useT();
  const router = useRouter();
  const [register, registering] = useRegisterMutation();
  const [login, loggingIn] = useLoginMutation();
  const [form, setForm] = useState({ username: "", email: "", pass: "", major: "it" as RegisterRequest["major"] });
  const [problem, setProblem] = useState("");
  const busy = registering.isLoading || loggingIn.isLoading;
  const set = (patch: Partial<typeof form>) => setForm({ ...form, ...patch });
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setProblem("");
    const email = form.email.trim();
    try {
      await register({ ...form, username: form.username.trim(), email, role: "user" }).unwrap();
    } catch (error) {
      setProblem(errorMessage(error, t("Chưa đăng ký được, bạn thử lại nhé")));
      return;
    }
    try {
      // Người mới vào thẳng trình ghép, khỏi phải gõ lại mật khẩu vừa đặt
      await login({ email, password: form.pass }).unwrap();
      onClose();
      router.push("/manager/builder");
    } catch {
      toast.success(t("Đã tạo tài khoản, bạn đăng nhập nhé"));
      if (onSwitchToLogin) onSwitchToLogin(); else onClose();
    }
  };
  return (
    <Modal title={t("Tạo tài khoản")} onClose={onClose}>
      <form className="st-form" onSubmit={submit}>
        <label className="st-field"><span>{t("Tên hiển thị")}</span><input className="st-input" name="username" required maxLength={100} autoComplete="name" value={form.username} onChange={(event) => set({ username: event.target.value })} /></label>
        <label className="st-field"><span>{t("Email")}</span><input className="st-input" type="email" name="email" required maxLength={100} autoComplete="email" value={form.email} onChange={(event) => set({ email: event.target.value })} /></label>
        <PasswordField label={t("Mật khẩu, từ 6 ký tự")} name="pass" required minLength={6} maxLength={100} autoComplete="new-password" value={form.pass} onChange={(event) => set({ pass: event.target.value })} />
        <label className="st-field"><span>{t("Ngành của bạn")}</span><select className="st-input" name="major" value={form.major} onChange={(event) => set({ major: event.target.value as RegisterRequest["major"] })}>{MAJORS.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}</select></label>
        {problem && <p className="st-error" role="alert">{problem}</p>}
        <button type="submit" className="st-btn st-main" disabled={busy}>{busy && <Loader2 size={18} className="st-spin" />}{t("Tạo tài khoản")}</button>
        {onSwitchToLogin && <p className="st-muted">{t("Đã có tài khoản? ")}<button type="button" className="st-link" onClick={onSwitchToLogin}>{t("Đăng nhập")}</button></p>}
      </form>
    </Modal>
  );
}
