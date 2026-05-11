"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastInviteLink, setLastInviteLink] = useState("");

  useEffect(() => {
    if (status === "unauthenticated" || (session?.user as any)?.role !== "admin") {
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
      alert(data.error || "Failed to create invitation");
    }
  };

  if (status === "loading") return <div className="p-10">Loading admin panel...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-12">
        <header>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">System Administration</h1>
          <p className="text-slate-500 mt-2">Manage invitations and user access for VSCode Lab.</p>
        </header>

        <section className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-xl font-bold mb-6">Invite New User</h2>
          <form onSubmit={handleInvite} className="flex flex-col md:flex-row gap-4">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="user@example.com"
              required
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <select 
              value={role}
              onChange={e => setRole(e.target.value)}
              className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 outline-none"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition-all disabled:opacity-50"
            >
              {loading ? "Generating..." : "Generate Invite"}
            </button>
          </form>

          {lastInviteLink && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl">
              <p className="text-sm text-green-700 font-medium mb-2">Invitation generated successfully!</p>
              <div className="flex gap-2">
                <input 
                  readOnly 
                  value={lastInviteLink} 
                  className="flex-1 bg-white border border-green-200 px-3 py-2 rounded-lg text-xs font-mono"
                />
                <button 
                  onClick={() => navigator.clipboard.writeText(lastInviteLink)}
                  className="bg-white px-4 py-2 rounded-lg border border-green-200 text-xs font-bold hover:bg-green-100"
                >
                  Copy
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-xl font-bold mb-6">Pending & Used Invitations</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className="pb-4 font-semibold text-slate-500 text-sm">Email</th>
                  <th className="pb-4 font-semibold text-slate-500 text-sm">Role</th>
                  <th className="pb-4 font-semibold text-slate-500 text-sm">Status</th>
                  <th className="pb-4 font-semibold text-slate-500 text-sm">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {invitations.map((invite: any) => (
                  <tr key={invite.id}>
                    <td className="py-4 font-medium">{invite.email}</td>
                    <td className="py-4"><span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-xs uppercase">{invite.role}</span></td>
                    <td className="py-4">
                      {invite.usedAt ? (
                        <span className="text-green-600 text-sm font-bold">Used</span>
                      ) : new Date(invite.expiresAt) < new Date() ? (
                        <span className="text-red-600 text-sm font-bold">Expired</span>
                      ) : (
                        <span className="text-blue-600 text-sm font-bold">Pending</span>
                      )}
                    </td>
                    <td className="py-4 text-sm text-slate-500">{new Date(invite.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
