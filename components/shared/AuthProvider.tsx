"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/useAuthStore";

/**
 * AuthProvider — app ke root layout mein wrap karo.
 * Supabase session ko Zustand store mein sync karta hai.
 * Jab user login/logout kare to Navbar automatically update hoti hai.
 * 
 * Optimized: Skips redundant getUser() calls if session already exists in store.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { session, setSession, clearSession, setLoading } = useAuthStore();
  const initializedRef = useRef(false);

  useEffect(() => {
    // Avoid running the init logic more than once per mount
    if (initializedRef.current) return;
    initializedRef.current = true;

    const supabase = createClient();

    // 1. Only fetch session if store is empty (avoids redundant API call)
    const initSession = async () => {
      // If we already have a session in the store, skip the expensive fetch
      if (session) {
        setLoading(false);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .single();

        setSession({
          id: user.id,
          email: user.email ?? "",
          role: roleData?.role ?? null,
        });
      } else {
        clearSession();
      }
    };

    initSession();

    // 2. Auth state changes sun'o (login/logout hone par auto-update)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, authSession) => {
      if (event === "SIGNED_IN" && authSession?.user) {
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", authSession.user.id)
          .single();

        setSession({
          id: authSession.user.id,
          email: authSession.user.email ?? "",
          role: roleData?.role ?? null,
        });
      } else if (event === "SIGNED_OUT") {
        clearSession();
      }
    });

    // Cleanup subscription on unmount
    return () => subscription.unsubscribe();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return <>{children}</>;
}
