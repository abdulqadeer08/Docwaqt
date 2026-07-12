import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminLayoutClient } from "@/components/admin/AdminLayoutClient";

/**
 * Admin Layout — shared layout for /admin/* routes.
 * Server-side auth check: redirect if not admin.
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

  return <AdminLayoutClient session={session}>{children}</AdminLayoutClient>;
}

