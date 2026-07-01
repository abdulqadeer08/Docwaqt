"use client";

import { usePathname } from "next/navigation";

interface ActiveSidebarLinkProps {
  href: string;
  children: React.ReactNode;
  /** If true, only exact match will be considered active */
  exact?: boolean;
}

/**
 * Sidebar nav link that automatically highlights when the current route matches.
 */
export function ActiveSidebarLink({
  href,
  children,
  exact = false,
}: ActiveSidebarLinkProps) {
  const pathname = usePathname();

  const isActive = exact
    ? pathname === href
    : pathname === href || pathname.startsWith(href + "/");

  return (
    <a
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`sidebar-link group ${isActive ? "sidebar-link-active" : ""}`}
    >
      {children}
    </a>
  );
}
