"use client";

import { Suspense, useEffect, useState, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") || "";

  const [status, setStatus] = useState<"checking" | "valid" | "invalid" | "submitting" | "done">("checking");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      return;
    }
    (async () => {
      try {
        const r = await fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`);
        const data = await r.json();
        setStatus(data.valid ? "valid" : "invalid");
      } catch {
        setStatus("invalid");
      }
    })();
  }, [token]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setStatus("submitting");
    try {
      const r = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      if (!r.ok) {
        const data = await r.json().catch(() => ({}));
        setError(data.error || "Reset failed");
        setStatus("valid");
        return;
      }
      setStatus("done");
      setTimeout(() => router.replace("/login"), 1500);
    } catch {
      setError("Network error");
      setStatus("valid");
    }
  }

  return (
    <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
      <h1 className="text-[22px] font-bold tracking-tight text-slate-900">Reset password</h1>
      <p className="text-[14px] text-slate-500 mt-1">Choose a new password for your account.</p>

      {status === "checking" && (
        <p className="mt-6 text-[13px] text-slate-400">Validating link…</p>
      )}

      {status === "invalid" && (
        <div className="mt-6 space-y-3">
          <p className="text-[14px] text-red-600 font-medium">
            This recovery link is invalid or has expired.
          </p>
          <Link href="/forgot-password" className="text-[13px] font-semibold text-[#2563eb] hover:underline">
            Request a new one →
          </Link>
        </div>
      )}

      {status === "done" && (
        <p className="mt-6 text-[14px] text-emerald-600 font-medium">
          Password updated. Redirecting to login…
        </p>
      )}

      {(status === "valid" || status === "submitting") && (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">New password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              maxLength={128}
              className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">Confirm</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              maxLength={128}
              className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
            />
          </div>
          {error && <p className="text-[12px] font-medium text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full h-11 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white rounded-lg text-[14px] font-semibold transition-all"
          >
            {status === "submitting" ? "Saving…" : "Reset password"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f5fb] px-4">
      <Suspense fallback={<div className="text-slate-400">Loading…</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
