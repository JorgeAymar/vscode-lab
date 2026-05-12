"use client";

import { useState, useMemo } from "react";
import { User, Invitation } from "@prisma/client";

export default function UsersList({ initialUsers, initialInvitations }: { initialUsers: any[], initialInvitations: Invitation[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [invitations, setInvitations] = useState(initialInvitations);
  const [search, setSearch] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("user");
  const [loading, setLoading] = useState(false);
  const [lastLink, setLastLink] = useState("");

  const filteredUsers = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter(u => 
      u.name?.toLowerCase().includes(q) || 
      u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLastLink("");

    const res = await fetch("/api/admin/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setLastLink(data.inviteLink);
      setInviteEmail("");
      // Refresh invitations list
      const invRes = await fetch("/api/admin/invitations");
      const invData = await invRes.json();
      setInvitations(invData);
    }
  };

  const stats = [
    { label: "Total Users", value: users.length },
    { label: "Engineers", value: users.filter(u => u.role === "user").length },
    { label: "QA / Ops", value: users.filter(u => u.role === "qa" || u.role === "deployer").length },
    { label: "Pending", value: invitations.filter(i => !i.usedAt).length },
  ];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">User Management</h1>
          <p className="text-slate-500 mt-2 text-lg">Control access and invitations for VSCode Lab.</p>
        </div>
        
        {/* Quick Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full lg:w-80 h-12 pl-12 pr-4 bg-slate-900 border border-slate-800 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600">🔍</span>
        </div>
      </div>

      {/* Stats Grid - Agency OS Style */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(stat => (
          <div key={stat.label} className="p-6 bg-slate-900/50 border border-slate-800 rounded-3xl backdrop-blur-sm">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">{stat.label}</p>
            <p className="text-3xl font-black text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Main Content: Invite + List */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left: Invite Form */}
        <div className="xl:col-span-1 space-y-6">
          <div className="p-8 bg-white/[0.02] border border-white/5 rounded-[32px] backdrop-blur-xl">
            <h3 className="text-xl font-bold text-white mb-6">New Invitation</h3>
            <form onSubmit={handleInvite} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                  className="w-full h-12 px-4 bg-slate-900 border border-slate-800 rounded-xl text-white outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Assigned Role</label>
                <select
                  value={inviteRole}
                  onChange={e => setInviteRole(e.target.value)}
                  className="w-full h-12 px-4 bg-slate-900 border border-slate-800 rounded-xl text-white outline-none focus:border-blue-500/50"
                >
                  <option value="user">Developer (User)</option>
                  <option value="qa">QA Engineer</option>
                  <option value="deployer">Release Deployer</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
              <button
                disabled={loading}
                className="w-full h-12 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? "Generating..." : "Generate Link"}
              </button>
            </form>

            {lastLink && (
              <div className="mt-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl space-y-3">
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Share this link</p>
                <div className="flex gap-2">
                  <input readOnly value={lastLink} className="flex-1 bg-black/20 border border-white/5 px-3 py-2 rounded-lg text-[10px] font-mono text-blue-100" />
                  <button onClick={() => navigator.clipboard.writeText(lastLink)} className="px-3 py-2 bg-blue-500 text-white text-[10px] font-bold rounded-lg">Copy</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Users Table */}
        <div className="xl:col-span-2">
          <div className="bg-white/[0.02] border border-white/5 rounded-[32px] overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.01]">
                  <th className="px-8 py-5 text-[11px] font-bold text-slate-500 uppercase tracking-widest">User</th>
                  <th className="px-8 py-5 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Role</th>
                  <th className="px-8 py-5 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Joined</th>
                  <th className="px-8 py-5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.map(user => (
                  <tr key={user.id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center border border-white/10 text-white font-bold">
                          {user.name?.[0] || user.email[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">{user.name || "Pending..."}</p>
                          <p className="text-[11px] text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] ${
                        user.role === 'admin' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 
                        user.role === 'qa' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        user.role === 'deployer' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-slate-800 text-slate-400 border border-white/5'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-[11px] text-slate-500 font-mono">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button className="p-2 text-slate-600 hover:text-white transition-colors">
                        ⚙️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
