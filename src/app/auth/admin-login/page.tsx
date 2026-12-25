"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clearLoginToken } from "@/store/slices/auth";
import { useLoginMutation } from "@/store/queries/auth";
import { useAppDispatch } from "@/utils/redux";
import { Submit } from "../../admin/_components/parts";
import { PasswordField } from "../_components/fields";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

export default function AdminLoginPage() {
  const t = useT();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [problem, setProblem] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setProblem("");
    try {
      const { user } = await login({ ...form, email: form.email.trim() }).unwrap();
      if (user.role === "admin") return router.push("/admin");
      dispatch(clearLoginToken());
      setProblem(t("Tài khoản này không có quyền quản trị"));
    } catch (error) {
      setProblem(errorMessage(error, t("Chưa đăng nhập được, bạn thử lại nhé")));
    }
  };
  return (
    <div className="st"><div className="st-wrap st-page">
      <h1>{t("Đăng nhập quản trị")}</h1>
      <form className="st-form st-account" onSubmit={submit}>
        <label className="st-field"><span>{t("Email")}</span><input className="st-input" type="email" name="email" required autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
        <PasswordField label={t("Mật khẩu")} name="password" required autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        {problem && <p className="st-error" role="alert">{problem}</p>}
        <Submit busy={isLoading}>{t("Đăng nhập")}</Submit>
      </form>
    </div></div>
  );
}
