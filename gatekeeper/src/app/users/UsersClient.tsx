"use client";

import { useState, useMemo } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import UserMenu from "@/components/UserMenu";
import {
  Users as UsersIcon,
  UserCheck,
  Filter,
  ChevronDown,
  MoreHorizontal,
  Trash2,
  Search,
  Pencil,
} from "lucide-react";

type User = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  language?: string | null;
  createdAt: string;
  _count: { projects: number; logs: number };
};

const ROLES = ["developer", "qa", "deployer", "admin"];
const ROLE_LABELS: Record<string, string> = {
  developer: "Developer",
  qa: "QA",
  deployer: "Deployer",
  admin: "Admin",
  user: "User", // legacy rows
};
const roleLabel = (r: string) => ROLE_LABELS[r] || r;
const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "pt", label: "Português" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
];

type Tab = "all" | "pending";

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const diff = Math.max(0, Date.now() - then);
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} mins ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hours ago`;
  const d = Math.floor(h / 24);
  return `${d} days ago`;
}

function deriveStatus(iso: string): { label: string; dot: string; tone: string } {
  const diffH = (Date.now() - new Date(iso).getTime()) / 3_600_000;
  if (diffH < 1) return { label: "Active", dot: "bg-emerald-500", tone: "text-emerald-700" };
  if (diffH < 24) return { label: "Away", dot: "bg-amber-500", tone: "text-amber-700" };
  return { label: "Offline", dot: "bg-slate-400", tone: "text-slate-500" };
}

const ROLE_STYLES: Record<string, string> = {
  admin: "bg-[#e0e7ff] text-[#4338ca]",
  user: "bg-[#e0e7ff] text-[#4338ca]",
  qa: "bg-emerald-50 text-emerald-700",
  deployer: "bg-amber-50 text-amber-700",
};

export default function UsersClient({ initialUsers }: { initialUsers: User[] }) {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "developer" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showInviteEmail, setShowInviteEmail] = useState(false);
  const [emailForm, setEmailForm] = useState({ email: "", role: "developer" });
  const [emailSending, setEmailSending] = useState(false);
  const [emailMsg, setEmailMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function sendInviteByEmail(e: React.FormEvent) {
    e.preventDefault();
    setEmailSending(true);
    setEmailMsg(null);
    try {
      const res = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emailForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setEmailMsg({ kind: "error", text: data.error || "Failed to send invitation" });
        return;
      }
      if (data.emailSent) {
        setEmailMsg({ kind: "success", text: `Invitation sent to ${emailForm.email}` });
      } else if (data.inviteLink) {
        setEmailMsg({
          kind: "success",
          text: `SMTP not configured. Share this link: ${data.inviteLink}`,
        });
      }
      setEmailForm({ email: "", role: "developer" });
    } catch {
      setEmailMsg({ kind: "error", text: "Network error" });
    } finally {
      setEmailSending(false);
    }
  }
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name?.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const activeCount = useMemo(
    () =>
      users.filter(
        (u) => (Date.now() - new Date(u.createdAt).getTime()) / 3_600_000 < 24,
      ).length,
    [users],
  );

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed");
        return;
      }
      setUsers((prev) => [
        { ...data, _count: { projects: 0, logs: 0 } },
        ...prev,
      ]);
      setForm({ name: "", email: "", password: "", role: "developer" });
      setShowInvite(false);
    } catch {
      setError("Network error");
    } finally {
      setSaving(false);
    }
  }

  async function deleteUser(id: string) {
    await fetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: id }),
    });
    setUsers((prev) => prev.filter((u) => u.id !== id));
    setDeleteTarget(null);
  }

  async function changeRole(id: string, role: string) {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: id, role }),
    });
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
  }

  async function saveEdit(patch: { name: string; role: string; language: string }) {
    if (!editTarget) return;
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: editTarget.id, ...patch }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `Save failed (${res.status})`);
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === editTarget.id ? { ...u, ...patch } : u)),
    );
    setEditTarget(null);
  }

  return (
    <div className="min-h-screen bg-[#f4f5fb]">
      {/* Top bar */}
      <header className="h-[64px] px-8 flex items-center justify-between bg-[#f4f5fb] gap-4">
        <div className="relative w-[420px]">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..."
            className="w-full h-10 pl-11 pr-4 bg-white border border-slate-200 rounded-lg text-[14px] text-slate-700 outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] transition-all"
          />
        </div>
        <UserMenu />
      </header>

      <main className="px-8 pb-12 pt-2">
        {/* Title + stats row */}
        <div className="flex items-start justify-between gap-6 mb-8">
          <div>
            <h1 className="text-[32px] font-bold text-slate-900 tracking-tight leading-tight">
              Team Management
            </h1>
            <p className="text-[14px] text-slate-500 mt-2 max-w-[560px]">
              Manage your workspace members, roles, and access permissions across all projects.
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="bg-white border border-slate-200 rounded-2xl px-6 py-4 shadow-sm flex items-center gap-4 min-w-[200px]">
              <div className="w-11 h-11 rounded-xl bg-[#e0e7ff] flex items-center justify-center text-[#2563eb]">
                <UsersIcon size={20} />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  Total Members
                </p>
                <p className="text-[24px] font-bold text-slate-900 leading-none mt-1">
                  {users.length}
                </p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl px-6 py-4 shadow-sm flex items-center gap-4 min-w-[200px]">
              <div className="w-11 h-11 rounded-xl bg-[#e0e7ff] flex items-center justify-center text-[#2563eb]">
                <UserCheck size={20} />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  Active Users
                </p>
                <p className="text-[24px] font-bold text-slate-900 leading-none mt-1">
                  {activeCount}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs + filter + invite row */}
        <div className="bg-white border border-slate-200 rounded-2xl p-3 mb-6 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <TabButton active={tab === "all"} onClick={() => setTab("all")}>
              All Members
            </TabButton>
            <TabButton
              active={tab === "pending"}
              onClick={() => setTab("pending")}
            >
              Pending Invites
            </TabButton>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setFilterOpen((v) => !v)}
                className="h-10 px-4 bg-white border border-slate-200 rounded-lg text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2 min-w-[180px] justify-between shadow-sm"
              >
                <span className="flex items-center gap-2">
                  <Filter size={14} className="text-slate-400" />
                  {roleFilter
                    ? `Role: ${roleFilter}`
                    : "Filter by Role"}
                </span>
                <ChevronDown size={14} className="text-slate-400" />
              </button>
              {filterOpen && (
                <div className="absolute right-0 mt-1 w-[200px] bg-white border border-slate-200 rounded-lg shadow-lg z-20 p-1">
                  <button
                    onClick={() => {
                      setRoleFilter("");
                      setFilterOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-md text-[13px] hover:bg-slate-50"
                  >
                    All roles
                  </button>
                  {ROLES.map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        setRoleFilter(r);
                        setFilterOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-md text-[13px] hover:bg-slate-50 capitalize"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => setShowInviteEmail(true)}
              className="h-10 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-[13px] font-semibold transition-all"
            >
              Invite by Email
            </button>
            <button
              onClick={() => setShowInvite(true)}
              className="h-10 px-5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-lg text-[13px] font-semibold shadow-sm transition-all"
            >
              Invite User
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {tab === "pending" ? (
            <div className="py-16 text-center text-slate-500 text-[14px]">
              No pending invitations.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[2fr_1fr_1fr_1fr_60px] px-7 py-4 border-b border-slate-100 text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                <div>Member</div>
                <div>Role</div>
                <div>Status</div>
                <div>Last Activity</div>
                <div className="text-right">Actions</div>
              </div>
              {paginated.length === 0 ? (
                <div className="py-16 text-center text-slate-500 text-[14px]">
                  No users match your filters.
                </div>
              ) : (
                paginated.map((u) => {
                  const status = deriveStatus(u.createdAt);
                  return (
                    <div
                      key={u.id}
                      className="grid grid-cols-[2fr_1fr_1fr_1fr_60px] px-7 py-5 items-center border-b border-slate-50 last:border-b-0 hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar name={u.name} email={u.email} />
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-slate-900 truncate">
                            {u.name || "Pending..."}
                          </p>
                          <p className="text-[12px] text-slate-500 truncate">
                            {u.email}
                          </p>
                        </div>
                      </div>
                      <div>
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-[12px] font-medium capitalize ${
                            ROLE_STYLES[u.role] || "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {u.role}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${status.dot}`}
                        />
                        <span className={`text-[13px] ${status.tone}`}>
                          {status.label}
                        </span>
                      </div>
                      <div className="text-[13px] text-slate-500">
                        {relativeTime(u.createdAt)}
                      </div>
                      <div className="text-right">
                        <RowActions
                          user={u}
                          onEdit={() => setEditTarget(u)}
                          onChangeRole={(r) => changeRole(u.id, r)}
                          onDelete={() => setDeleteTarget(u)}
                        />
                      </div>
                    </div>
                  );
                })
              )}

              {/* Pagination */}
              <div className="px-7 py-4 border-t border-slate-100 flex items-center justify-between text-[13px] text-slate-500">
                <span>
                  Showing {(currentPage - 1) * PAGE_SIZE + 1} to{" "}
                  {Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
                  {filtered.length} members
                </span>
                <div className="flex items-center gap-2">
                  <PagerBtn
                    disabled={currentPage === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    ‹
                  </PagerBtn>
                  <PagerBtn
                    disabled={currentPage === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    ›
                  </PagerBtn>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Invite modal */}
      {showInvite && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowInvite(false);
          }}
        >
          <form
            onSubmit={createUser}
            className="bg-white rounded-2xl p-7 shadow-2xl w-[500px] max-w-[92vw] border border-slate-200"
          >
            <h2 className="text-[20px] font-bold text-slate-900 mb-1">
              Invite User
            </h2>
            <p className="text-[13px] text-slate-500 mb-5">
              Add a new team member to your workspace.
            </p>
            <div className="space-y-4">
              <Field label="Full name">
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Alex Rivera"
                  className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
                />
              </Field>
              <Field label="Email">
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="name@company.com"
                  className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
                />
              </Field>
              <Field label="Temporary password">
                <input
                  required
                  type="password"
                  minLength={6}
                  value={form.password}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, password: e.target.value }))
                  }
                  placeholder="••••••••"
                  className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
                />
              </Field>
              <Field label="Role">
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, role: e.target.value }))
                  }
                  className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] capitalize"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {error && (
              <p className="mt-3 text-[12px] font-medium text-red-600">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                className="h-10 px-4 border border-slate-200 rounded-lg text-[13px] font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-10 px-5 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white rounded-lg text-[13px] font-semibold"
              >
                {saving ? "Creating…" : "Send Invite"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Invite by Email modal */}
      {showInviteEmail && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowInviteEmail(false);
              setEmailMsg(null);
            }
          }}
        >
          <form
            onSubmit={sendInviteByEmail}
            className="bg-white rounded-2xl p-7 shadow-2xl w-[460px] max-w-[92vw] border border-slate-200"
          >
            <h2 className="text-[20px] font-bold text-slate-900 mb-1">
              Invite by Email
            </h2>
            <p className="text-[13px] text-slate-500 mb-5">
              Send an invitation link to a new member by email. They&apos;ll set their own password.
            </p>
            <div className="space-y-4">
              <Field label="Email">
                <input
                  required
                  type="email"
                  value={emailForm.email}
                  onChange={(e) =>
                    setEmailForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="teammate@company.com"
                  className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
                />
              </Field>
              <Field label="Role">
                <select
                  value={emailForm.role}
                  onChange={(e) =>
                    setEmailForm((p) => ({ ...p, role: e.target.value }))
                  }
                  className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {emailMsg && (
              <p
                className={`mt-3 text-[12px] font-medium break-all ${
                  emailMsg.kind === "success" ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {emailMsg.text}
              </p>
            )}
            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => {
                  setShowInviteEmail(false);
                  setEmailMsg(null);
                }}
                className="h-10 px-4 border border-slate-200 rounded-lg text-[13px] font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={emailSending}
                className="h-10 px-5 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white rounded-lg text-[13px] font-semibold"
              >
                {emailSending ? "Sending…" : "Send Invitation"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Remove user"
        message={`Permanently remove ${deleteTarget?.email}? This cannot be undone.`}
        confirmLabel="Remove"
        variant="danger"
        onConfirm={() => deleteUser(deleteTarget!.id)}
        onCancel={() => setDeleteTarget(null)}
      />

      {editTarget && (
        <EditUserModal
          user={editTarget}
          onClose={() => setEditTarget(null)}
          onSave={saveEdit}
        />
      )}
    </div>
  );
}

function EditUserModal({
  user,
  onClose,
  onSave,
}: {
  user: User;
  onClose: () => void;
  onSave: (patch: { name: string; role: string; language: string }) => Promise<void>;
}) {
  const [name, setName] = useState(user.name || "");
  const [role, setRole] = useState(user.role);
  const [language, setLanguage] = useState(user.language || "en");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave({ name, role, language });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={submit}
        className="bg-white rounded-2xl p-7 shadow-2xl w-[500px] max-w-[92vw] border border-slate-200"
      >
        <h2 className="text-[20px] font-bold text-slate-900 mb-1">Edit User</h2>
        <p className="text-[13px] text-slate-500 mb-5">{user.email}</p>

        <div className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] capitalize"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <p className="mt-3 text-[12px] font-medium text-red-600">{error}</p>
        )}
        <div className="flex justify-end gap-2 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 border border-slate-200 rounded-lg text-[13px] font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-10 px-5 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white rounded-lg text-[13px] font-semibold"
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`h-9 px-4 rounded-lg text-[13px] font-semibold transition-all ${
        active
          ? "bg-slate-100 text-slate-900"
          : "text-slate-500 hover:text-slate-900"
      }`}
    >
      {children}
    </button>
  );
}

function Avatar({ name, email }: { name: string | null; email: string }) {
  const letter = (name || email)[0]?.toUpperCase() || "?";
  const initials =
    name && name.trim().split(/\s+/).length >= 2
      ? name
          .trim()
          .split(/\s+/)
          .map((p) => p[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
      : letter;
  return (
    <div className="w-10 h-10 rounded-full bg-[#e0e7ff] flex items-center justify-center text-[#4338ca] font-semibold text-[13px] shrink-0">
      {initials}
    </div>
  );
}

function PagerBtn({
  disabled,
  onClick,
  children,
}: {
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className="w-8 h-8 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center text-[16px]"
    >
      {children}
    </button>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

function RowActions({
  user,
  onEdit,
  onChangeRole,
  onDelete,
}: {
  user: User;
  onEdit: () => void;
  onChangeRole: (role: string) => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-8 h-8 rounded-md text-slate-400 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-all"
      >
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 mt-1 w-[200px] bg-white border border-slate-200 rounded-lg shadow-lg z-20 p-1">
            <button
              onClick={() => {
                onEdit();
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-[13px] text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
            >
              <Pencil size={13} />
              Edit user
            </button>
            <div className="my-1 border-t border-slate-100" />
            <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Quick role change
            </p>
            {ROLES.map((r) => (
              <button
                key={r}
                onClick={() => {
                  onChangeRole(r);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-md text-[13px] hover:bg-slate-50 capitalize ${
                  user.role === r ? "text-[#2563eb] font-semibold" : "text-slate-700"
                }`}
              >
                {r}
              </button>
            ))}
            <div className="my-1 border-t border-slate-100" />
            <button
              onClick={() => {
                onDelete();
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-[13px] text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <Trash2 size={13} />
              Remove user
            </button>
          </div>
        </>
      )}
    </div>
  );
}
