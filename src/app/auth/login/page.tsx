"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LivingPicture } from "@/components/site/LivingPicture";
import ForgotPasswordModal from "../_components/ForgotPasswordModal";
import { LoginForm } from "../_components/LoginForm";
import RegisterModal from "../_components/RegisterModal";

const ART = "/art/xuong-doc.webp";
type Open = "register" | "forgot-password" | null;

export default function LoginPage() {
  const router = useRouter();
  const [open, setOpen] = useState<Open>(null);
  useEffect(() => {
    const modal = new URLSearchParams(window.location.search).get("modal");
    if (modal === "register" || modal === "forgot-password") setOpen(modal);
  }, []);
  const show = (modal: Open) => {
    setOpen(modal);
    window.history.replaceState(null, "", modal ? `/auth/login?modal=${modal}` : "/auth/login");
  };
  return (
    <div className="st st-auth">
      <div className="st-auth-art"><LivingPicture src={ART} /></div>
      <section className="st-auth-form">
        <h1>Đăng nhập</h1>
        <LoginForm onDone={() => router.push("/manager/portfolio")} onForgot={() => show("forgot-password")} onRegister={() => show("register")} />
      </section>
      {open === "register" && <RegisterModal onClose={() => show(null)} onSwitchToLogin={() => show(null)} />}
      {open === "forgot-password" && <ForgotPasswordModal onClose={() => show(null)} />}
    </div>
  );
}
