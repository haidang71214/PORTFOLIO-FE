"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useT } from "@/i18n";

/** Thẻ dialog của trình duyệt: giữ focus bên trong, bấm Esc hoặc ra ngoài để đóng */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  // Phải đóng trước khi thẻ bị gỡ khỏi trang, trình duyệt mới trả focus về nút đã mở nó
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // Mở ra là gõ được ngay, thay vì đứng ở nút đóng. Máy cảm ứng thì không, để bàn phím không che khung
    if (window.matchMedia("(pointer: fine)").matches) dialog?.querySelector<HTMLElement>("input:not([type=file], [type=checkbox]), textarea")?.focus();
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={ref} className="st-dialog" aria-label={title} onCancel={(event) => { event.preventDefault(); onClose(); }} onPointerDown={(event) => { if (event.target === ref.current) onClose(); }}>
      <div>
        <header><h2>{title}</h2><button type="button" className="st-btn st-icon" aria-label={t("Đóng")} onClick={onClose}><X size={20} /></button></header>
        {children}
      </div>
    </dialog>
  );
}
