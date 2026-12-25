"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "@/components/site/icons";

export function PasswordField({ label, ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const [shown, setShown] = useState(false);
  return (
    <label className="st-field"><span>{label}</span>
      <span className="st-pass">
        <input {...input} className="st-input" type={shown ? "text" : "password"} />
        <button type="button" className="st-btn st-icon" aria-label={shown ? "Ẩn mật khẩu" : "Hiện mật khẩu"} onClick={() => setShown(!shown)}>{shown ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </span>
    </label>
  );
}
