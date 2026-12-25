"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useT } from "@/i18n";

export default function ThemeToggle({ className = "st-btn st-icon" }: { className?: string }) {
  const t = useT();
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button type="button" className={className} aria-label={dark ? t("Chuyển sang nền sáng") : t("Chuyển sang nền tối")} onClick={() => setTheme(dark ? "light" : "dark")}>
      {dark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}
