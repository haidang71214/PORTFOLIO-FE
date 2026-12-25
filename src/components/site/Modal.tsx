"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "@/components/site/icons";

/** Thẻ dialog của trình duyệt: giữ focus bên trong, bấm Esc hoặc ra ngoài để đóng */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={ref} className="st-dialog" aria-label={title} onCancel={(event) => { event.preventDefault(); onClose(); }} onPointerDown={(event) => { if (event.target === ref.current) onClose(); }}>
      <div>
        <header><h2>{title}</h2><button type="button" className="st-btn st-icon" aria-label="Đóng" onClick={onClose}><X size={20} /></button></header>
        {children}
      </div>
    </dialog>
  );
}
