"use client";

import { useEffect, useState, FormEvent } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { useT } from "@/context/LanguageContext";
import { SUPPORTED_LOCALES } from "@/lib/i18n/dictionaries";

const LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  es: "Español",
  pt: "Português",
  fr: "Français",
  de: "Deutsch",
};

type Me = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  language: string;
};

export default function ProfilePage() {
  const { status, update } = useSession();
  const router = useRouter();
  const t = useT();
  const [me, setMe] = useState<Me | null>(null);
  const [name, setName] = useState("");
  const [language, setLanguage] = useState("en");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    let alive = true;
    (async () => {
      const res = await fetch("/api/me");
      if (!res.ok) return;
      const data = (await res.json()) as Me;
      if (!alive) return;
      setMe(data);
      setName(data.name || "");
      setLanguage(data.language || "en");
    })();
    return () => {
      alive = false;
    };
  }, [status]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, language }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMsg({ kind: "error", text: data.error || t.profile.saveError });
        return;
      }
      const updated = (await res.json()) as Me;
      const languageChanged = updated.language !== (me?.language || "en");
      setMe(updated);
      await update();
      setMsg({ kind: "success", text: t.profile.saved });
      // If the locale changed, force a full reload so the dictionary applied
      // by LanguageProvider reflects the new value everywhere immediately.
      if (languageChanged) {
        setTimeout(() => window.location.reload(), 400);
      }
    } catch {
      setMsg({ kind: "error", text: t.profile.saveError });
    } finally {
      setSaving(false);
    }
  }

  if (status === "loading" || !me) return null;

  return (
    <div className="max-w-2xl mx-auto px-8 py-10">
      <header className="mb-8">
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
          {t.profile.title}
        </h1>
        <p className="text-[14px] text-slate-500 mt-1">{t.profile.subtitle}</p>
      </header>

      <form
        onSubmit={save}
        className="bg-white border border-slate-200/70 rounded-2xl p-7 space-y-5"
      >
        <div>
          <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
            {t.profile.name}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
          />
        </div>

        <div>
          <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
            {t.profile.email}
          </label>
          <input
            type="email"
            value={me.email}
            disabled
            className="w-full h-11 px-4 bg-slate-100 border border-slate-200 rounded-lg text-[14px] text-slate-500 cursor-not-allowed"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              {t.profile.role}
            </label>
            <input
              type="text"
              value={me.role}
              disabled
              className="w-full h-11 px-4 bg-slate-100 border border-slate-200 rounded-lg text-[14px] text-slate-500 capitalize cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              {t.profile.language}
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
            >
              {SUPPORTED_LOCALES.map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code] || code}
                </option>
              ))}
            </select>
          </div>
        </div>

        {msg && (
          <p
            className={`text-[12px] font-medium ${
              msg.kind === "success" ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {msg.text}
          </p>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="h-10 px-5 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white rounded-lg text-[13px] font-semibold flex items-center gap-2 transition-all"
          >
            <Save size={15} />
            {t.profile.save}
          </button>
        </div>
      </form>
    </div>
  );
}
