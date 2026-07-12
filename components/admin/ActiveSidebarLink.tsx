"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface ActiveSidebarLinkProps {
  href: string;
  children: React.ReactNode;
  /** If true, only exact match will be considered active */
  exact?: boolean;
  isCollapsed?: boolean;
}

/**
 * Sidebar nav link that automatically highlights when the current route matches.
 */
export function ActiveSidebarLink({
  href,
  children,
  exact = false,
  isCollapsed = false,
}: ActiveSidebarLinkProps) {
  const pathname = usePathname();

  const isActive = exact
    ? pathname === href
    : pathname === href || pathname.startsWith(href + "/");

  return (
    <a
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 overflow-hidden",
        isCollapsed ? "justify-center px-0" : "",
        isActive
          ? "text-emerald-400 bg-emerald-400/10 shadow-[inset_3px_0_0_#34d399]"
          : "text-gray-400 hover:text-white hover:bg-white/10"
      )}
      title={isCollapsed ? (typeof children === 'string' ? children : '') : undefined}
    >
      {children}
    </a>
  );
}
