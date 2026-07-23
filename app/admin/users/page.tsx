import { createServiceClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { assignAdminRole, removeAdminRole } from "@/app/admin/actions";
import { SuccessBanner } from "@/components/admin/SuccessBanner";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { Suspense } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin Users — Super Admin" };

interface AdminRole {
  id: string;
  user_id: string;
  role: string;
  created_at: string;
}

export default async function AdminUsersPage() {
  const session = await getSession();
  if (session?.role !== "super_admin") redirect("/admin/dashboard");

  const supabase = createServiceClient();
  
  const [rolesResult, usersResult] = await Promise.all([
    supabase.from("user_roles").select("id, user_id, role, created_at").order("created_at", { ascending: false }),
    supabase.auth.admin.listUsers().catch(() => ({ data: null }))
  ]);

  const { data: adminRoles } = rolesResult;
  let userEmails: Record<string, string> = {};
  
  if (usersResult?.data?.users) {
    userEmails = Object.fromEntries(usersResult.data.users.map((u: { id: string; email?: string }) => [u.id, u.email ?? "Unknown"]));
  }

  const ROLE_STYLES: Record<string, { label: string; cls: string }> = {
    super_admin:  { label: "Super Admin",  cls: "text-purple-300 bg-purple-400/10 border-purple-400/20" },
    doctor_admin: { label: "Doctor Admin", cls: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20" },
  };

  return (
    <div className="space-y-6">
      <Suspense fallback={null}><SuccessBanner /></Suspense>

      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl p-6 md:p-8" style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(5,14,26,0.4) 60%)", border: "1px solid rgba(124,58,237,0.25)", backdropFilter: "blur(20px)" }}>
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full" style={{ background: "radial-gradient(circle, rgba(124,58,237,0.25) 0%, transparent 70%)", transform: "translate(30%, -40%)" }} />
        <div className="relative z-10">
          <p className="text-purple-400 text-xs font-bold tracking-widest uppercase mb-2">Access Control</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Admin Users</h1>
          <p className="text-white/50 text-sm mt-2"><span className="text-purple-300 font-bold">{adminRoles?.length ?? 0}</span> admin accounts — super admin only</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Admins Table */}
        <div className="lg:col-span-2 space-y-4">
          <p className="text-xs font-bold text-white/40 uppercase tracking-widest px-1">Current Admins ({adminRoles?.length ?? 0})</p>
          {!adminRoles || adminRoles.length === 0 ? (
            <div className="rounded-2xl p-12 text-center" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)" }}>
                <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              </div>
              <p className="text-white font-bold mb-1">No admins assigned</p>
              <p className="text-white/40 text-sm">Use the form to assign your first admin role.</p>
            </div>
          ) : (
            <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <table className="w-full text-sm">
                <thead style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <tr>
                    {["User", "Role", ""].map((h) => (
                      <th key={h} className={`py-4 font-bold text-[10px] uppercase tracking-widest text-white/30 ${h === "" ? "text-right pr-6" : "text-left"} ${h === "User" ? "pl-6" : "pl-4"}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {adminRoles.map((ar: AdminRole, i: number) => {
                    const roleInfo = ROLE_STYLES[ar.role] ?? { label: ar.role, cls: "text-white/60 bg-white/5 border-white/10" };
                    const email = userEmails[ar.user_id] ?? ar.user_id;
                    const isSelf = email === session?.email;
                    return (
                      <tr key={ar.id} className="group transition-colors hover:bg-white/[0.03]" style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.04)" : undefined }}>
                        <td className="pl-6 pr-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-purple-300 font-bold flex-shrink-0" style={{ background: "rgba(124,58,237,0.2)", border: "1px solid rgba(124,58,237,0.35)" }}>
                              {email.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-white">{email}</p>
                              {isSelf && <p className="text-[10px] text-purple-400 font-bold mt-0.5 tracking-wider uppercase">You</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center px-3 py-1.5 rounded-lg border text-xs font-bold ${roleInfo.cls}`}>{roleInfo.label}</span>
                        </td>
                        <td className="pr-6 pl-4 py-4">
                          <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                            {isSelf ? (
                              <span className="text-[11px] text-white/30 italic">Cannot remove yourself</span>
                            ) : (
                              <DeleteButton action={removeAdminRole.bind(null, ar.user_id)} confirmMessage={`Remove admin access for "${email}"?`} label="Remove" size="sm" />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Assign Form */}
        <div className="space-y-4">
          <p className="text-xs font-bold text-white/40 uppercase tracking-widest px-1">Assign New Admin</p>
          <div className="rounded-2xl p-6" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <form action={assignAdminRole} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-sm font-semibold text-white/70 mb-2">Email <span className="text-red-400">*</span></label>
                <input id="admin-email" type="email" name="email" required placeholder="admin@example.com" className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none focus:ring-1 focus:ring-purple-500/50" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
                <p className="text-[11px] text-white/30 mt-1.5">User must already have an account</p>
              </div>
              <div>
                <label htmlFor="admin-role" className="block text-sm font-semibold text-white/70 mb-2">Role <span className="text-red-400">*</span></label>
                <select id="admin-role" name="role" required className="w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none focus:ring-1 focus:ring-purple-500/50" style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <option value="doctor_admin" className="bg-slate-900">Doctor Admin</option>
                  <option value="super_admin" className="bg-slate-900">Super Admin</option>
                </select>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold text-white hover:-translate-y-0.5 transition-all duration-200" style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)", boxShadow: "0 0 20px rgba(124,58,237,0.3)" }}>
                Assign Admin Role
              </button>
            </form>
          </div>
          <div className="rounded-xl p-4" style={{ background: "rgba(217,119,6,0.1)", border: "1px solid rgba(217,119,6,0.2)" }}>
            <p className="text-xs font-bold text-amber-400 mb-2">Role Permissions</p>
            <ul className="text-xs text-white/50 space-y-1">
              <li>• <span className="text-white/70 font-semibold">Super Admin</span> — Full platform control</li>
              <li>• <span className="text-white/70 font-semibold">Doctor Admin</span> — Own schedules &amp; reviews only</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}