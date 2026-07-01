import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminLogoutButton } from "@/components/shared/AdminLogoutButton";
import { ActiveSidebarLink } from "@/components/admin/ActiveSidebarLink";

/**
 * Admin Layout — /admin/* routes ke liye shared layout.
 * Server-side auth check: agar admin nahi hai to redirect.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  // Not logged in → login page
  if (!session) {
    redirect("/login?redirect=/admin/dashboard");
  }

  // Logged in but not admin → unauthorized
  if (!session.role) {
    redirect("/unauthorized");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* ── Sidebar ── */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200 fixed top-16 bottom-0 z-40">
        <div className="flex flex-col flex-1 overflow-y-auto py-4">
          {/* Admin Info */}
          <div className="px-4 pb-4 mb-2 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1A6B3C] to-[#22875C] flex items-center justify-center text-white font-bold text-sm">
                {session.email.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {session.email.split("@")[0]}
                </p>
                <p className="text-xs text-[#1A6B3C] font-medium capitalize">
                  {session.role.replace("_", " ")}
                </p>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="px-3 space-y-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">
              Main Menu
            </p>

            <ActiveSidebarLink href="/admin/dashboard" exact>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Dashboard
            </ActiveSidebarLink>

            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 pt-4 mb-2">
              Manage
            </p>

            {session.role === "super_admin" && (
              <ActiveSidebarLink href="/admin/doctors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Doctors
              </ActiveSidebarLink>
            )}

            {session.role === "doctor_admin" && (
              <ActiveSidebarLink href="/admin/profile">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                My Profile
              </ActiveSidebarLink>
            )}


            <ActiveSidebarLink href="/admin/schedules">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Schedules
            </ActiveSidebarLink>

            <ActiveSidebarLink href="/admin/reviews">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              Reviews
            </ActiveSidebarLink>

            {session.role === "super_admin" && (
              <>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 pt-4 mb-2">
                  Super Admin
                </p>
                <ActiveSidebarLink href="/admin/users">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Admin Users
                </ActiveSidebarLink>
              </>
            )}
          </nav>
        </div>

        {/* Logout at bottom */}
        <div className="p-3 border-t border-gray-100">
          <AdminLogoutButton />
        </div>
      </aside>

      {/* ── Main Content Area ── */}
      <div className="flex-1 lg:ml-64 pt-16">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

