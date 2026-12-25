"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { t } from "@/i18n";

const MAX_MB = 10;
export const okImage = (file: File) => {
  if (!file.type.startsWith("image/")) return void toast.error(t("Chọn file ảnh PNG, JPG hoặc WebP"));
  if (file.size > MAX_MB * 1024 * 1024) return void toast.error(t("Ảnh nặng quá {} MB, bạn nén lại giúp nhé", MAX_MB));
  return true;
};

/** Ảnh vừa chọn, chưa tải lên. Địa chỉ tạm phải thu hồi khi không dùng nữa */
export function LocalPicture({ file }: { file: File }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt="" /> : null;
}
