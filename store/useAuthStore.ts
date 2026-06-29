"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { UserSession, Language } from "@/types";

interface AuthState {
  session: UserSession | null;
  language: Language;
  isLoading: boolean;

  // Actions
  setSession: (session: UserSession | null) => void;
  setLanguage: (lang: Language) => void;
  setLoading: (loading: boolean) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      language: "en",
      isLoading: true,

      setSession: (session) => set({ session, isLoading: false }),
      setLanguage: (language) => set({ language }),
      setLoading: (isLoading) => set({ isLoading }),
      clearSession: () => set({ session: null, isLoading: false }),
    }),
    {
      name: "docwaqt-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        language: state.language,
        // Don't persist session — always re-fetch from Supabase
      }),
    }
  )
);
