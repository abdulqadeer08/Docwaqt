import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/server";
import type { UserSession, AdminRole } from "@/types";

/**
 * Get the current authenticated session from Supabase.
 * Returns null if not authenticated.
 */
export async function getSession(): Promise<UserSession | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const role = await getRole(user.id);

    return {
      id: user.id,
      email: user.email ?? "",
      role: role?.role ?? null,
      hospital_id: role?.hospital_id ?? null,
    };
  } catch {
    return null;
  }
}

/**
 * Get the role record for a given user ID from the user_roles table.
 * Returns null if no role found (i.e., regular patient).
 */
export async function getRole(
  userId: string
): Promise<{ role: AdminRole; hospital_id: string | null } | null> {
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("user_roles")
      .select("role, hospital_id")
      .eq("user_id", userId)
      .single();

    if (error || !data) return null;
    return { role: data.role as AdminRole, hospital_id: data.hospital_id };
  } catch {
    return null;
  }
}

/**
 * Check if a user has any admin role.
 */
export async function isAdmin(userId: string): Promise<boolean> {
  const role = await getRole(userId);
  return role !== null;
}

/**
 * Require admin access — throws an error if the user is not an admin.
 * Use in API route handlers.
 */
export async function requireAdmin(): Promise<UserSession> {
  const session = await getSession();

  if (!session) {
    throw new Error("UNAUTHORIZED: Not authenticated");
  }

  if (!session.role) {
    throw new Error("FORBIDDEN: Admin access required");
  }

  return session;
}

/**
 * Require super_admin role specifically.
 */
export async function requireSuperAdmin(): Promise<UserSession> {
  const session = await requireAdmin();

  if (session.role !== "super_admin") {
    throw new Error("FORBIDDEN: Super admin access required");
  }

  return session;
}
