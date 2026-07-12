"use client";

import { logout } from "@/app/auth/actions";
import { cn } from "@/lib/utils";

/**
 * Logout button — Client Component (onClick use karta hai)
 */
export function AdminLogoutButton({ isCollapsed = false }: { isCollapsed?: boolean }) {
  return (
    <form action={logout} className="w-full">
      <button
        type="submit"
        className={cn(
          "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 overflow-hidden",
          isCollapsed ? "justify-center px-0" : "",
          "text-red-400 hover:text-red-300 hover:bg-red-500/10"
        )}
        title={isCollapsed ? "Logout" : undefined}
      >
        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        <span className={cn("transition-all duration-300 truncate", isCollapsed && "w-0 opacity-0 hidden")}>
          Logout
        </span>
      </button>
    </form>
  );
}

