"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  UserPlus, 
  Shield, 
  Mail, 
  Clipboard, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldAlert,
  Server,
  RefreshCw,
  Search
} from "lucide-react";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastInviteLink, setLastInviteLink] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated" || !session?.user?.role || session.user.role !== "admin") {
      router.push("/dashboard");
    } else {
      fetchInvitations();
    }
  }, [status, session]);

  const fetchInvitations = async () => {
    const res = await fetch("/api/admin/invitations");
    const data = await res.json();
    setInvitations(data);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLastInviteLink("");
    setError("");

    const res = await fetch("/api/admin/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role }),
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setLastInviteLink(data.inviteLink);
      setEmail("");
      fetchInvitations();
    } else {
      setError(data.error || "Failed to create invitation");
    }
  };

  if (status === "loading") return (
    <div className="min-h-screen bg-[#f8f9fc] flex items-center justify-center">
      <RefreshCw size={24} className="text-indigo-600 animate-spin" />
    </div>
  );

  return (
    <div className="p-10 space-y-12 animate-in fade-in duration-700 bg-[#f8f9fc] min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600">Access Control Center</p>
          </div>
          <h1 className="text-4xl font-black tracking-tightest uppercase text-slate-900 italic">User Governance</h1>
          <p className="text-sm mt-2 font-medium text-slate-500">
            Manage system invitations, roles, and administrative authentication protocols.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-5 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <Shield size={16} className="text-indigo-500" />
            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-widest">Active Admins: 1</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Invite Form Section */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-[40px] p-8 shadow-sm h-full">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-6">
              <UserPlus size={24} className="text-indigo-600" />
            </div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tightest italic mb-2">Issue Invitation</h2>
            <p className="text-xs font-medium text-slate-400 mb-8 leading-relaxed">
              Provision new access tokens for verified enterprise collaborators.
            </p>

            <form onSubmit={handleInvite} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Target Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <input
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setError(""); }}
                    placeholder="name@enterprise.com"
                    required
                    className="w-full h-14 pl-12 pr-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Assigned Role</label>
                <div className="relative">
                  <ShieldAlert className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    className="w-full h-14 pl-12 pr-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all cursor-pointer"
                  >
                    <option value="user">Standard User</option>
                    <option value="admin">System Admin</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 bg-slate-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none shadow-xl shadow-slate-900/10"
              >
                {loading ? <RefreshCw size={18} className="animate-spin" /> : <><UserPlus size={18} /> Provision Access</>}
              </button>
            </form>

            {error && (
              <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-100 flex items-center gap-3">
                <AlertCircle size={16} className="text-red-500" />
                <p className="text-[10px] font-bold text-red-600 uppercase">{error}</p>
              </div>
            )}

            {lastInviteLink && (
              <div className="mt-8 animate-in zoom-in-95 duration-500">
                <div className="p-5 rounded-[24px] bg-indigo-50 border border-indigo-100">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 size={14} className="text-indigo-600" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-700">Token Generated Successfully</span>
                  </div>
                  <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-indigo-100 mb-4">
                    <p className="text-[11px] font-mono font-bold text-indigo-600 truncate flex-1">{lastInviteLink}</p>
                    <button
                      onClick={() => navigator.clipboard.writeText(lastInviteLink)}
                      className="p-2 hover:bg-indigo-50 rounded-lg text-indigo-600 transition-colors"
                    >
                      <Clipboard size={16} />
                    </button>
                  </div>
                  <p className="text-[9px] font-medium text-indigo-400 text-center uppercase tracking-tighter">Share this link with the target user to complete onboarding.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Invitations Registry Section */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200 rounded-[40px] p-10 shadow-sm min-h-full">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tightest italic">Registry History</h2>
                <p className="text-xs font-medium text-slate-400">Chronological log of issued authentication tokens.</p>
              </div>
              <div className="px-5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Total: {invitations.length}</span>
              </div>
            </div>

            {invitations.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-20 h-20 rounded-[28px] bg-slate-50 border border-slate-100 flex items-center justify-center mx-auto mb-6">
                  <Search size={32} className="text-slate-200" />
                </div>
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">No Active Invitations</h3>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="pb-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Entity Details</th>
                      <th className="pb-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Permissions</th>
                      <th className="pb-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Status</th>
                      <th className="pb-5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Provisioned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {invitations.map((inv: any) => {
                      const isExpired = !inv.usedAt && new Date(inv.expiresAt) < new Date();
                      return (
                        <tr key={inv.id} className="group hover:bg-slate-50/50 transition-colors">
                          <td className="py-6 pr-4">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:shadow-sm transition-all">
                                <Mail size={16} />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-700">{inv.email}</p>
                                <p className="text-[10px] font-mono text-slate-300">ID: {inv.id.slice(0, 8)}...</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-6 pr-4">
                            <span className={`text-[10px] font-black px-3 py-1 rounded-full border uppercase tracking-widest ${
                              inv.role === 'admin' 
                              ? 'bg-amber-50 border-amber-100 text-amber-600' 
                              : 'bg-indigo-50 border-indigo-100 text-indigo-600'
                            }`}>
                              {inv.role}
                            </span>
                          </td>
                          <td className="py-6 pr-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-1.5 h-1.5 rounded-full ${
                                inv.usedAt ? 'bg-indigo-500' : isExpired ? 'bg-red-400' : 'bg-emerald-400'
                              }`} />
                              <span className={`text-[10px] font-black uppercase tracking-widest ${
                                inv.usedAt ? 'text-indigo-600' : isExpired ? 'text-red-500' : 'text-emerald-600'
                              }`}>
                                {inv.usedAt ? 'Authorized' : isExpired ? 'Expired' : 'Live'}
                              </span>
                            </div>
                          </td>
                          <td className="py-6 text-right">
                            <p className="text-xs font-bold text-slate-400">{new Date(inv.createdAt).toLocaleDateString()}</p>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
