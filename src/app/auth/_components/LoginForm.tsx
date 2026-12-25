"use client";

import { useState } from "react";
import { Loader2 } from "@/components/site/icons";
import { useLoginMutation } from "@/store/queries/auth";
import { PasswordField } from "./fields";
import { errorMessage } from "@/utils/errorMessage";

export function LoginForm({ onDone, onForgot, onRegister }: { onDone: () => void; onForgot: () => void; onRegister: () => void }) {
  const [login, { isLoading }] = useLoginMutation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [problem, setProblem] = useState("");
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setProblem("");
    try {
      await login({ ...form, email: form.email.trim() }).unwrap();
      onDone();
    } catch (error) {
      setProblem(errorMessage(error, "Chưa đăng nhập được, bạn thử lại nhé"));
    }
  };
  return (
    <form className="st-form" onSubmit={submit}>
      <label className="st-field"><span>Email</span><input className="st-input" type="email" name="email" required maxLength={100} autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
      <PasswordField label="Mật khẩu" name="password" required autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
      {problem && <p className="st-error" role="alert">{problem}</p>}
      <button type="submit" className="st-btn st-main" disabled={isLoading}>{isLoading && <Loader2 size={18} className="st-spin" />}Đăng nhập</button>
      <div className="st-row" style={{ justifyContent: "space-between" }}>
        <p className="st-muted">Chưa có tài khoản? <button type="button" className="st-link" onClick={onRegister}>Đăng ký</button></p>
        <button type="button" className="st-link st-muted" onClick={onForgot}>Quên mật khẩu</button>
      </div>
    </form>
  );
}
