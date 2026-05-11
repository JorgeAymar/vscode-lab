"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isValidToken, setIsValidToken] = useState<boolean | null>(null);

  useEffect(() => {
    if (!token) {
      setIsValidToken(false);
      return;
    }
    
    // Check token validity
    fetch(`/api/auth/invitation?token=${token}`)
      .then(res => res.json())
      .then(data => {
        if (data.valid) {
          setIsValidToken(true);
          setEmail(data.email);
        } else {
          setIsValidToken(false);
        }
      });
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, password, token }),
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      router.push("/login?registered=true");
    } else {
      setError(data.error || "Registration failed");
    }
  };

  if (isValidToken === null) return <div className="min-h-screen flex items-center justify-center">Verifying invitation...</div>;
  
  if (isValidToken === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 p-12 rounded-3xl shadow-xl text-center space-y-6">
          <div className="text-6xl">🚫</div>
          <h1 className="text-2xl font-bold">Invalid Invitation</h1>
          <p className="text-slate-500">This link is invalid or has expired. Please contact an admin for a new invitation.</p>
          <Link href="/login" className="block py-3 text-blue-600 font-bold hover:underline">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 font-sans">
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-700 via-blue-600 to-cyan-700" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/30">
            <span className="text-white font-bold text-xl">V</span>
          </div>
          <span className="text-white font-bold text-2xl tracking-tight">VSCode Lab</span>
        </div>
        <div className="relative z-10">
          <h2 className="text-white text-5xl font-extrabold leading-tight">Create your<br/>private workspace.</h2>
          <p className="text-blue-100/70 mt-6 text-lg max-w-md">Join your team and start coding in a secure, isolated environment.</p>
        </div>
        <div className="relative z-10">
          <p className="text-white/40 text-sm">© 2026 VSCode Lab • Premium Cloud IDE</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-white dark:bg-slate-950">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Join VSCode Lab</h1>
            <p className="text-slate-500 mt-2">Setting up account for <span className="font-bold text-slate-900 dark:text-slate-200">{email}</span></p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="John Doe"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Create Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium">{error}</div>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-70"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
