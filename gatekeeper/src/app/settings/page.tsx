"use client";

import { useState, FormEvent, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Lock, Sun, Moon, Monitor } from "lucide-react";
import { useT } from "@/context/LanguageContext";

type Theme = "light" | "dark" | "system";

export default function SettingsPage() {
  const { status } = useSession();
  const router = useRouter();
  const t = useT();

  const [theme, setTheme] = useState<Theme>("light");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  useEffect(() => {
    const stored = (localStorage.getItem("theme") as Theme | null) || "light";
    setTheme(stored);
    applyTheme(stored);
  }, []);

  function applyTheme(value: Theme) {
    const root = document.documentElement;
    const dark =
      value === "dark" ||
      (value === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.dataset.theme = dark ? "dark" : "light";
    root.classList.toggle("dark", dark);
  }

  function pickTheme(value: Theme) {
    setTheme(value);
    localStorage.setItem("theme", value);
    applyTheme(value);
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (next.length < 8) {
      setMsg({ kind: "error", text: t.settings.passwordTooShort });
      return;
    }
    if (next !== confirm) {
      setMsg({ kind: "error", text: t.settings.passwordMismatch });
      return;
    }
    if (!current) {
      setMsg({ kind: "error", text: t.settings.currentRequired });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/me/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.error === "incorrect") {
          setMsg({ kind: "error", text: t.settings.incorrectPassword });
        } else if (data.error === "tooShort") {
          setMsg({ kind: "error", text: t.settings.passwordTooShort });
        } else if (data.error === "currentRequired") {
          setMsg({ kind: "error", text: t.settings.currentRequired });
        } else {
          setMsg({ kind: "error", text: data.error || "Error" });
        }
        return;
      }
      setMsg({ kind: "success", text: t.settings.passwordChanged });
      setCurrent("");
      setNext("");
      setConfirm("");
    } finally {
      setSaving(false);
    }
  }

  if (status === "loading") return null;

  return (
    <div className="max-w-2xl mx-auto px-8 py-10 space-y-8">
      <header>
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
          {t.settings.title}
        </h1>
        <p className="text-[14px] text-slate-500 mt-1">{t.settings.subtitle}</p>
      </header>

      {/* Appearance */}
      <section className="bg-white border border-slate-200/70 rounded-2xl p-7">
        <h2 className="text-[16px] font-bold text-slate-900 mb-1">
          {t.settings.appearance}
        </h2>
        <p className="text-[13px] text-slate-500 mb-5">{t.settings.theme}</p>
        <div className="grid grid-cols-3 gap-3">
          {(
            [
              { value: "light", label: t.settings.themeLight, icon: Sun },
              { value: "dark", label: t.settings.themeDark, icon: Moon },
              { value: "system", label: t.settings.themeSystem, icon: Monitor },
            ] as { value: Theme; label: string; icon: typeof Sun }[]
          ).map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => pickTheme(value)}
              className={`flex flex-col items-center justify-center gap-2 h-20 rounded-xl border transition-all ${
                theme === value
                  ? "border-[#2563eb] bg-[#e0e7ff] text-[#2563eb]"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300"
              }`}
            >
              <Icon size={18} strokeWidth={theme === value ? 2.5 : 2} />
              <span className="text-[12px] font-semibold">{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className="bg-white border border-slate-200/70 rounded-2xl p-7">
        <h2 className="text-[16px] font-bold text-slate-900 mb-1">
          {t.settings.security}
        </h2>
        <p className="text-[13px] text-slate-500 mb-5">{t.settings.changePassword}</p>
        <form onSubmit={changePassword} className="space-y-4">
          <PasswordField
            label={t.settings.currentPassword}
            value={current}
            onChange={setCurrent}
            autoComplete="current-password"
          />
          <PasswordField
            label={t.settings.newPassword}
            value={next}
            onChange={setNext}
            autoComplete="new-password"
          />
          <PasswordField
            label={t.settings.confirmPassword}
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
          />
          {msg && (
            <p
              className={`text-[12px] font-medium ${
                msg.kind === "success" ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {msg.text}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || !current || !next || !confirm}
              className="h-10 px-5 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white rounded-lg text-[13px] font-semibold flex items-center gap-2 transition-all"
            >
              <Lock size={14} />
              {t.settings.changePassword}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
}) {
  return (
    <div>
      <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
        {label}
      </label>
      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        maxLength={200}
        className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
      />
    </div>
  );
}
