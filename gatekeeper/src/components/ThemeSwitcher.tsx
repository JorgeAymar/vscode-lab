"use client";

import { useState, useEffect } from "react";
import { Moon, Sun, Circle, Monitor } from "lucide-react";

type Theme = "dark" | "intermediate" | "light";

const THEMES = [
  { value: "dark",         label: "Obsidian",   icon: Moon },
  { value: "intermediate", label: "Indiglow",   icon: Circle },
  { value: "light",        label: "Arctic",     icon: Sun },
] as const;

export default function ThemeSwitcher() {
  const [current, setCurrent] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("lab-theme") as Theme | null;
    if (saved) apply(saved, false);
  }, []);

  function apply(t: Theme, save = true) {
    setCurrent(t);
    document.documentElement.setAttribute("data-theme", t);
    if (save) localStorage.setItem("lab-theme", t);
  }

  if (!mounted) return <div className="w-24 h-8 bg-white/5 rounded-lg animate-pulse" />;

  return (
    <div className="flex items-center gap-1 p-1 rounded-xl bg-black/20 border border-white/5 shadow-inner">
      {THEMES.map(t => {
        const Icon = t.icon;
        const active = current === t.value;
        return (
          <button
            key={t.value}
            onClick={() => apply(t.value)}
            title={t.label}
            aria-label={`Switch to ${t.label} theme`}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${
              active 
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" 
                : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
            }`}
          >
            <Icon size={14} strokeWidth={active ? 3 : 2} />
          </button>
        );
      })}
    </div>
  );
}

