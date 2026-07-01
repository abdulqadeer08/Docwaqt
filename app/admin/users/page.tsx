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

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  super_admin:    { label: "Super Admin",    color: "bg-purple-100 text-purple-800" },
  doctor_admin:   { label: "Doctor Admin",   color: "bg-emerald-100 text-emerald-800" },
};

export default async function AdminUsersPage() {
  const session = await getSession();

  // Only super_admin can access this page
  if (session?.role !== "super_admin") {
    redirect("/admin/dashboard");
  }

  const supabase = createServiceClient();

  // Get all admin users with their roles
  const { data: adminRoles } = await supabase
    .from("user_roles")
    .select("id, user_id, role, created_at")
    .order("created_at", { ascending: false });

  // Get user emails from auth.admin
  let userEmails: Record<string, string> = {};
  try {
    const { data: authUsers } = await supabase.auth.admin.listUsers();
    if (authUsers?.users) {
      userEmails = Object.fromEntries(
        authUsers.users.map((u: { id: string; email?: string }) => [u.id, u.email ?? "Unknown"])
      );
    }
  } catch {
    // service role might not have admin access in some configs
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Users</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Admins ko manage karein — sirf super admin access kar sakta hai
        </p>
      </div>

      {/* Success Banner */}
      <Suspense fallback={null}>
        <SuccessBanner />
      </Suspense>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Left: Current Admins List ── */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-base font-semibold text-gray-800">
            Current Admins ({adminRoles?.length ?? 0})
          </h2>

          {!adminRoles || adminRoles.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="w-14 h-14 rounded-full bg-purple-50 flex items-center justify-center mx-auto mb-3">
                <svg className="w-7 h-7 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <p className="text-gray-500 text-sm">Abhi koi admin assign nahi kiya gaya.</p>
            </div>
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Email</th>
                    <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Role</th>
                    <th className="text-right px-5 py-3.5 font-semibold text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {adminRoles.map((ar: AdminRole) => {
                    const roleInfo = ROLE_LABELS[ar.role] ?? { label: ar.role, color: "bg-gray-100 text-gray-700" };
                    const email = userEmails[ar.user_id] ?? ar.user_id;
                    const isSelf = email === session?.email;
                    return (
                      <tr key={ar.id} className="table-row-hover">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                              {email.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 text-sm">{email}</p>
                              {isSelf && (
                                <p className="text-xs text-purple-600 font-medium">You</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${roleInfo.color}`}>
                            {roleInfo.label}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end">
                            {isSelf ? (
                              <span className="text-xs text-gray-400 italic">Apne aap ko nahi hata sakte</span>
                            ) : (
                              <DeleteButton
                                action={removeAdminRole.bind(null, ar.user_id)}
                                confirmMessage={`"${email}" ko admin access se hataana chahte hain?`}
                                label="Role Hatao"
                                size="sm"
                              />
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

        {/* ── Right: Assign New Role Form ── */}
        <div>
          <h2 className="text-base font-semibold text-gray-800 mb-4">
            Naya Admin Assign Karein
          </h2>
          <div className="card p-6">
            <form action={assignAdminRole} className="space-y-4">
              {/* Email */}
              <div>
                <label htmlFor="admin-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  id="admin-email"
                  type="email"
                  name="email"
                  required
                  placeholder="admin@example.com"
                  className="input-base"
                />
                <p className="text-xs text-gray-400 mt-1">
                  User ko pehle signup karna hoga
                </p>
              </div>

              {/* Role */}
              <div>
                <label htmlFor="admin-role" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Role <span className="text-red-500">*</span>
                </label>
                <select id="admin-role" name="role" className="input-base" required>
                  <option value="doctor_admin">Doctor Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn-primary w-full text-sm"
              >
                Admin Role Assign Karein
              </button>
            </form>
          </div>

          {/* Info card */}
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-xs font-semibold text-amber-800 mb-1">Role Permissions:</p>
            <ul className="text-xs text-amber-700 space-y-1">
              <li>• <strong>Super Admin</strong> — Sab kuch manage kar sakta hai</li>
              <li>• <strong>Doctor Admin</strong> — Sirf apne schedules aur reviews manage kare</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
