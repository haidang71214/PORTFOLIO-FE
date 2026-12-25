"use client";

import React, { useState, useEffect } from "react";
import { useT } from "@/i18n";

export const CountdownTimer = ({ expiresAt }: { expiresAt: string | null }) => {
  const t = useT();
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    if (!expiresAt) {
      setTimeLeft(t("Vĩnh viễn"));
      return;
    }

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const expiry = new Date(expiresAt).getTime();
      const distance = expiry - now;

      if (distance < 0) {
        clearInterval(interval);
        setTimeLeft(t("Đã hết hạn"));
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(t("{} ngày {} giờ {} phút {} giây", days, hours, minutes, seconds));
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, t]);

  if (!timeLeft) return <span className="text-gray-400 text-xs">{t("Đang tải")}</span>;

  const isExpired = !!expiresAt && timeLeft === t("Đã hết hạn");
  const isLifetime = !expiresAt;

  return (
    <div className={`font-semibold text-[10px] py-0.5 px-2 rounded-full inline-block ${
      isLifetime ? "bg-green-100 text-green-700" :
      isExpired ? "bg-red-100 text-red-700" :
      "bg-orange-100 text-orange-700"
    }`}>
      {timeLeft}
    </div>
  );
};
