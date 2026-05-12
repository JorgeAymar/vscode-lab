"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (r.status === 429) {
        setMessage("Too many requests. Try again in a few minutes.");
      } else {
        // Endpoint always returns 200 with the same generic message regardless
        // of whether the email exists (anti-enumeration).
        const data = await r.json().catch(() => ({}));
        setMessage(data.message || "If that email is in our system, we sent recovery instructions.");
      }
    } catch {
      setMessage("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020617] p-8 font-sans">
      <div className="max-w-[400px] w-full space-y-8">
        <div className="text-center">
          <div className="mb-8 inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">
             <span className="text-2xl font-black text-white">V</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Recover Password</h1>
          <p className="text-slate-500 mt-2">Enter your email to receive recovery link</p>
        </div>

        {message ? (
          <div className="p-6 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-center space-y-4">
            <p className="text-sm text-blue-200">{message}</p>
            <Link href="/login" className="block text-sm font-bold text-blue-400 hover:underline">Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
                className="w-full h-14 px-4 bg-slate-900/50 border border-slate-800 rounded-2xl text-white outline-none focus:border-blue-500/50 transition-all"
              />
            </div>
            <button
              disabled={loading}
              className="w-full h-14 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-100 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send Recovery Link"}
            </button>
            <div className="text-center">
              <Link href="/login" className="text-sm font-bold text-slate-500 hover:text-white transition-colors">Return to Login</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
