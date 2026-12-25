"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "@/components/site/icons";

export default function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button type="button" className="st-btn st-icon" aria-label={dark ? "Chuyển sang nền sáng" : "Chuyển sang nền tối"} onClick={() => setTheme(dark ? "light" : "dark")}>
      {dark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}
