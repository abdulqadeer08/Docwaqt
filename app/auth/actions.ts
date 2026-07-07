"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

/**
 * Server Action: Logout
 * Signs the user out server-side (clears session cookie securely).
 * Call this from a form action or button anywhere in the app.
 */
export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login?logged_out=true");
}
