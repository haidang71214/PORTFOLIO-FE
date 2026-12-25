"use client";

import { toast } from "sonner";
import { Modal } from "@/components/site/Modal";
import { LoginForm } from "./LoginForm";
import { useT } from "@/i18n";

export default function LoginModal({ onClose, onSwitchToRegister, onSwitchToForgot }: { onClose: () => void; onSwitchToRegister: () => void; onSwitchToForgot: () => void }) {
  const t = useT();
  return (
    <Modal title={t("Đăng nhập")} onClose={onClose}>
      <LoginForm onDone={() => { toast.success(t("Đã đăng nhập")); onClose(); }} onForgot={onSwitchToForgot} onRegister={onSwitchToRegister} />
    </Modal>
  );
}
