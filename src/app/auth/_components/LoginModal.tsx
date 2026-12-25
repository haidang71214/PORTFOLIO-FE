"use client";

import { toast } from "sonner";
import { Modal } from "@/components/site/Modal";
import { LoginForm } from "./LoginForm";

export default function LoginModal({ onClose, onSwitchToRegister, onSwitchToForgot }: { onClose: () => void; onSwitchToRegister: () => void; onSwitchToForgot: () => void }) {
  return (
    <Modal title="Đăng nhập" onClose={onClose}>
      <LoginForm onDone={() => { toast.success("Đã đăng nhập"); onClose(); }} onForgot={onSwitchToForgot} onRegister={onSwitchToRegister} />
    </Modal>
  );
}
