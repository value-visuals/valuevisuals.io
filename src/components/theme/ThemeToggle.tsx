"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";

// The app's ThemeToggle and enterprise-theme-control, without Tailwind utilities.
export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const isDark = theme === "system" ? systemDark : theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  return <button type="button" className="enterprise-theme-control" onClick={toggle} aria-label={label} title={label}>
    {isDark ? <Sun size={16}/> : <Moon size={16}/>}
  </button>;
}
