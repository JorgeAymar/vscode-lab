"use client";

import { useState, useEffect, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { 
  Shield, 
  Key, 
  Eye, 
  EyeOff, 
  User, 
  Mail, 
  Sparkles, 
  Zap,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Lock
} from "lucide-react";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (searchParams.get("registered")) {
      setSuccess("Account created successfully. Please sign in.");
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Authentication failed. Invalid system credentials.");
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex bg-[#020617] font-sans selection:bg-indigo-500/30 overflow-hidden">
      {/* Left Brand Panel: Industrial Showcase */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden items-center justify-center border-r border-white/[0.03]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_30%,#1e293b_0%,#020617_80%)]" />
        <div className="absolute inset-0 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        
        {/* Animated Architectural Elements */}
        <div className="absolute top-1/4 -left-32 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-violet-600/10 rounded-full blur-[120px] animate-pulse delay-1000" />
        
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none">
          <div className="w-[800px] h-[800px] border border-white rounded-full" />
          <div className="absolute w-[600px] h-[600px] border border-white rounded-full" />
          <div className="absolute w-[400px] h-[400px] border border-white rounded-full" />
        </div>

        <div className="relative z-10 text-center px-24">
          <div className="mb-12 inline-flex items-center justify-center w-28 h-28 rounded-[40px] bg-white/[0.02] border border-white/[0.08] backdrop-blur-3xl shadow-2xl relative group overflow-hidden">
             <div className="absolute inset-0 bg-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
             <Zap size={48} className="text-white relative z-10 group-hover:scale-110 transition-transform duration-500" fill="currentColor" />
          </div>
          <h2 className="text-6xl font-black text-white tracking-tightest leading-none mb-8">
            VSCODE LAB <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-400">PREMIUM IDE.</span>
          </h2>
          <p className="text-slate-500 text-xl max-w-lg mx-auto leading-relaxed font-medium">
            Personalized, secure, and isolated development environments for elite engineering clusters.
          </p>
          
          <div className="mt-20 grid grid-cols-3 gap-8">
             {[
               { icon: ShieldCheck, label: "Zero Trust" },
               { icon: Cpu, label: "High Density" },
               { icon: Lock, label: "Isolated" }
             ].map(item => (
               <div key={item.label} className="flex flex-col items-center gap-3">
                 <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center text-zinc-500">
                    <item.icon size={18} />
                 </div>
                 <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">{item.label}</span>
               </div>
             ))}
          </div>
        </div>
        
        <div className="absolute bottom-12 left-12 right-12 flex justify-between items-center text-zinc-600 text-[10px] font-black uppercase tracking-[0.3em]">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Node-01 Active</span>
          </div>
          <span>&copy; 2026 VSCODE LAB • V1.0.0 STABLE</span>
        </div>
      </div>

      {/* Right Form Panel: Authentication */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-24 bg-[#020617] relative">
        <div className="max-w-[420px] w-full space-y-12 animate-in fade-in slide-in-from-right-8 duration-700">
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-2">
               <Shield size={16} className="text-indigo-500" />
               <p className="text-[10px] font-black text-indigo-500/80 uppercase tracking-[0.3em]">Identity Protocol</p>
            </div>
            <h1 className="text-4xl font-black text-white tracking-tightest uppercase">System Login</h1>
            <p className="text-zinc-500 font-medium text-sm leading-relaxed">
              Authenticate via the neural bridge to access your private development clusters.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-600 ml-1 flex items-center gap-2">
                <Mail size={12} /> Registry Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="operator@cluster.io"
                required
                className="w-full h-14 px-6 bg-white/[0.02] border border-white/[0.08] rounded-2xl text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-medium"
              />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-600 flex items-center gap-2">
                  <Key size={12} /> Access Token
                </label>
                <Link href="/forgot-password" title="Forgot Password" className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 tracking-widest uppercase italic">Recover</Link>
              </div>
              <div className="relative group">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full h-14 px-6 bg-white/[0.02] border border-white/[0.08] rounded-2xl text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-5 bg-red-500/5 border border-red-500/10 rounded-2xl flex items-center gap-4 animate-in shake duration-500">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                <p className="text-[11px] text-red-400 font-black uppercase tracking-tightest leading-relaxed flex-1">{error}</p>
              </div>
            )}

            {success && (
              <div className="p-5 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-center gap-4">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                <p className="text-[11px] text-emerald-400 font-black uppercase tracking-tightest leading-relaxed flex-1">{success}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full h-16 bg-white hover:bg-zinc-100 text-[#020617] font-black uppercase tracking-[0.25em] text-[11px] rounded-2xl transition-all active:scale-[0.98] disabled:opacity-50 overflow-hidden shadow-2xl"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-violet-500 opacity-0 group-hover:opacity-10 transition-opacity" />
              <div className="relative z-10 flex items-center justify-center gap-3">
                {loading ? "Verifying Registry..." : (
                  <>Sign In <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" /></>
                )}
              </div>
            </button>
          </form>

          <div className="pt-10 text-center border-t border-white/[0.05]">
            <p className="text-xs font-medium text-zinc-500">
              Need access to this cluster? <Link href="#" className="text-indigo-400 font-black uppercase tracking-widest hover:text-indigo-300 transition-colors ml-1">Request Invitation</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#020617] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
    </div>}>
      <LoginContent />
    </Suspense>
  );
}

