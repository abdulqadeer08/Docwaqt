"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ActiveSidebarLink } from "./ActiveSidebarLink";
import { AdminLogoutButton } from "@/components/shared/AdminLogoutButton";
import { cn } from "@/lib/utils";

export function AdminLayoutClient({
  session,
  children,
}: {
  session: any;
  children: React.ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="min-h-screen flex relative" style={{ background: "linear-gradient(135deg, #050E1A 0%, #071422 40%, #060D18 100%)" }}>
      {/* ── Animated Background Gradient Orbs ── */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className="absolute rounded-full"
          style={{
            top: "-20%", left: "-10%", width: "600px", height: "600px",
            background: "radial-gradient(circle, #1A6B3C 0%, transparent 70%)",
            opacity: 0.15, animation: "adminFloat1 20s ease-in-out infinite"
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            top: "30%", right: "-15%", width: "500px", height: "500px",
            background: "radial-gradient(circle, #7C3AED 0%, transparent 70%)",
            opacity: 0.10, animation: "adminFloat2 25s ease-in-out infinite"
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            bottom: "-10%", left: "30%", width: "400px", height: "400px",
            background: "radial-gradient(circle, #D97706 0%, transparent 70%)",
            opacity: 0.08, animation: "adminFloat3 18s ease-in-out infinite"
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            top: "60%", left: "-5%", width: "300px", height: "300px",
            background: "radial-gradient(circle, #0EA5E9 0%, transparent 70%)",
            opacity: 0.06, animation: "adminFloat1 22s ease-in-out infinite reverse"
          }}
        />
      </div>

      <style>{`
        @keyframes adminFloat1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(40px, 30px) scale(1.1); }
        }
        @keyframes adminFloat2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-50px, -40px) scale(1.05); }
        }
        @keyframes adminFloat3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, -50px) scale(1.08); }
        }
      `}</style>

      {/* ── Sidebar ── */}
      <aside
        className={cn(
          "hidden lg:flex flex-col fixed top-20 bottom-0 z-40 transition-all duration-300",
          isCollapsed ? "w-20" : "w-64"
        )}
        style={{
          background: "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.03) 100%)",
          borderRight: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "blur(24px)",
        }}
      >
        {/* Top glow line */}
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(74,222,128,0.4), transparent)" }} />

        {/* Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-4 top-6 w-8 h-8 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-110 transition-all z-50"
          style={{
            background: "linear-gradient(135deg, #1A6B3C, #22875C)",
            border: "1px solid rgba(255,255,255,0.2)",
            boxShadow: "0 0 16px rgba(26,107,60,0.5)"
          }}
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        <div className="flex flex-col flex-1 overflow-y-auto py-6 overflow-x-hidden">
          {/* Admin Info */}
          <div className={cn("px-4 pb-5 mb-5 transition-all duration-300", isCollapsed && "items-center")} style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
            <div className={cn("flex items-center gap-3", isCollapsed && "justify-center")}>
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-base flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg, #1A6B3C, #22875C)",
                  boxShadow: "0 0 20px rgba(26,107,60,0.4), inset 0 1px 0 rgba(255,255,255,0.2)"
                }}
              >
                {session.email.charAt(0).toUpperCase()}
              </div>
              <div className={cn("flex-1 min-w-0 transition-all duration-300", isCollapsed ? "w-0 opacity-0 hidden" : "w-auto opacity-100")}>
                <p className="text-sm font-semibold text-white truncate">{session.email.split("@")[0]}</p>
                <p className="text-[10px] font-bold tracking-wider uppercase mt-0.5" style={{ color: "#4ade80" }}>
                  {session.role.replace("_", " ")}
                </p>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="px-3 space-y-0.5 flex-1">
            <p className={cn("text-[9px] font-bold uppercase tracking-widest px-3 mb-2 mt-1 transition-all", isCollapsed && "text-center px-0 opacity-0 hidden")} style={{ color: "rgba(74,222,128,0.45)" }}>
              Main Menu
            </p>

            <ActiveSidebarLink href="/admin/dashboard" exact isCollapsed={isCollapsed}>
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className={cn("transition-all duration-300 truncate", isCollapsed && "w-0 opacity-0 hidden")}>Dashboard</span>
            </ActiveSidebarLink>

            <p className={cn("text-[9px] font-bold uppercase tracking-widest px-3 pt-4 mb-2 transition-all", isCollapsed && "text-center px-0 opacity-0 hidden")} style={{ color: "rgba(74,222,128,0.45)" }}>
              Manage
            </p>

            {session.role === "super_admin" && (
              <ActiveSidebarLink href="/admin/doctors" isCollapsed={isCollapsed}>
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className={cn("transition-all duration-300 truncate", isCollapsed && "w-0 opacity-0 hidden")}>Doctors</span>
              </ActiveSidebarLink>
            )}

            {session.role === "doctor_admin" && (
              <ActiveSidebarLink href="/admin/profile" isCollapsed={isCollapsed}>
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className={cn("transition-all duration-300 truncate", isCollapsed && "w-0 opacity-0 hidden")}>My Profile</span>
              </ActiveSidebarLink>
            )}

            <ActiveSidebarLink href="/admin/schedules" isCollapsed={isCollapsed}>
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className={cn("transition-all duration-300 truncate", isCollapsed && "w-0 opacity-0 hidden")}>Schedules</span>
            </ActiveSidebarLink>

            <ActiveSidebarLink href="/admin/reviews" isCollapsed={isCollapsed}>
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              <span className={cn("transition-all duration-300 truncate", isCollapsed && "w-0 opacity-0 hidden")}>Reviews</span>
            </ActiveSidebarLink>

            {session.role === "super_admin" && (
              <>
                <p className={cn("text-[9px] font-bold uppercase tracking-widest px-3 pt-4 mb-2 transition-all", isCollapsed && "text-center px-0 opacity-0 hidden")} style={{ color: "rgba(74,222,128,0.45)" }}>
                  Super Admin
                </p>
                <ActiveSidebarLink href="/admin/users" isCollapsed={isCollapsed}>
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <span className={cn("transition-all duration-300 truncate", isCollapsed && "w-0 opacity-0 hidden")}>Admin Users</span>
                </ActiveSidebarLink>
              </>
            )}
          </nav>
        </div>

        {/* Logout at bottom */}
        <div className={cn("p-4 flex", isCollapsed ? "justify-center" : "")} style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <AdminLogoutButton isCollapsed={isCollapsed} />
        </div>
      </aside>

      {/* ── Main Content Area ── */}
      <div className={cn("flex-1 pt-20 transition-all duration-300 relative z-10 flex flex-col min-h-screen", isCollapsed ? "lg:ml-20" : "lg:ml-64")}>
        <div className="p-4 sm:p-6 lg:p-8 w-full flex-1">
          {children}
        </div>
        
        {/* Dedicated Admin Footer */}
        <footer className="mt-auto py-5 px-6 lg:px-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/40 bg-[#050E1A]/80 backdrop-blur-md">
          <p>© {new Date().getFullYear()} DoctorWaqt Admin Panel. All rights reserved.</p>
          <p className="flex items-center gap-1">Made with <span className="text-red-500">❤️</span> in Pakistan 🇵🇰</p>
        </footer>
      </div>
    </div>
  );
}
