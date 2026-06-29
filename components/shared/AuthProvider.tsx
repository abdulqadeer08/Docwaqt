"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/useAuthStore";

/**
 * AuthProvider — app ke root layout mein wrap karo.
 * Supabase session ko Zustand store mein sync karta hai.
 * Jab user login/logout kare to Navbar automatically update hoti hai.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setSession, clearSession } = useAuthStore();

  useEffect(() => {
    const supabase = createClient();

    // 1. App load hote hi current session check karo
    const initSession = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        // User ka role bhi fetch karo
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role, hospital_id")
          .eq("user_id", user.id)
          .single();

        setSession({
          id: user.id,
          email: user.email ?? "",
          role: roleData?.role ?? null,
          hospital_id: roleData?.hospital_id ?? null,
        });
      } else {
        clearSession();
      }
    };

    initSession();

    // 2. Auth state changes sun'o (login/logout hone par auto-update)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role, hospital_id")
          .eq("user_id", session.user.id)
          .single();

        setSession({
          id: session.user.id,
          email: session.user.email ?? "",
          role: roleData?.role ?? null,
          hospital_id: roleData?.hospital_id ?? null,
        });
      } else if (event === "SIGNED_OUT") {
        clearSession();
      }
    });

    // Cleanup subscription on unmount
    return () => subscription.unsubscribe();
  }, [setSession, clearSession]);

  return <>{children}</>;
}
