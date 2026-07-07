"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Menu, X, Globe, LogIn, LogOut, User } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/search", label: "Find Doctor", labelUr: "ڈاکٹر تلاش کریں" },
  { href: "/hospitals", label: "Hospitals", labelUr: "ہسپتال" },
  { href: "/about", label: "About", labelUr: "ہمارے بارے میں" },
];

export function Navbar() {
  const router = useRouter();
  const { session, language, setLanguage, clearSession } = useAuthStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Detect scroll for glassmorphism effect
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsMobileOpen(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    clearSession();
    // Force a hard navigation to clear all cached state
    window.location.href = "/login?logged_out=true";
  };

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "ur" : "en");
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "glass shadow-glass border-b border-white/20"
          : "bg-white/95 backdrop-blur-sm border-b border-gray-100"
      )}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* ── Logo ──────────────────────────────────────────────────────── */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5 text-white"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-bold text-gray-900 text-lg tracking-tight">
                DoctorWaqt
              </span>
              <span className="text-[10px] text-primary font-medium tracking-wide hidden sm:block">
                سہی ڈاکٹر، سہی وقت
              </span>
            </div>
          </Link>

          {/* ── Desktop Search ────────────────────────────────────────────── */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-md mx-6"
          >
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === "ur"
                    ? "ڈاکٹر یا ہسپتال تلاش کریں..."
                    : "Search doctor, specialty, hospital..."
                }
                className={cn(
                  "w-full pl-10 pr-4 py-2 text-sm rounded-full border border-gray-200",
                  "bg-gray-50 focus:bg-white focus:border-primary",
                  "focus:outline-none focus:ring-2 focus:ring-primary/20",
                  "transition-all duration-200",
                  language === "ur" && "font-urdu text-right"
                )}
              />
            </div>
          </form>

          {/* ── Desktop Nav ───────────────────────────────────────────────── */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-2 text-sm font-medium rounded-lg text-gray-600",
                  "hover:text-primary hover:bg-primary-50 transition-all duration-150",
                  language === "ur" && "font-urdu"
                )}
              >
                {language === "ur" ? link.labelUr : link.label}
              </Link>
            ))}

            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg 
                         text-gray-600 hover:text-primary hover:bg-primary-50 transition-all duration-150"
              title="Toggle language"
            >
              <Globe className="w-4 h-4" />
              <span>{language === "en" ? "اردو" : "EN"}</span>
            </button>

            {/* Auth Button */}
            {session ? (
              <div className="flex items-center gap-2 ml-2">
                {session.role && (
                  <Link
                    href="/admin/dashboard"
                    className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg 
                               text-primary bg-primary-50 hover:bg-primary-100 transition-all duration-150"
                  >
                    <User className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg 
                             text-gray-600 hover:text-red-600 hover:bg-red-50 transition-all duration-150"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 ml-2 btn-primary text-sm py-2 px-4"
              >
                <LogIn className="w-4 h-4" />
                <span>{language === "ur" ? "لاگ ان" : "Login"}</span>
              </Link>
            )}
          </nav>

          {/* ── Mobile Menu Button ────────────────────────────────────────── */}
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:text-primary hover:bg-primary-50 transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* ── Mobile Menu ───────────────────────────────────────────────────── */}
        {isMobileOpen && (
          <div className="md:hidden border-t border-gray-100 py-3 space-y-1 animate-slide-down">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="px-2 pb-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search doctors..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </form>

            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileOpen(false)}
                className="flex px-3 py-2.5 text-sm font-medium rounded-lg text-gray-600 hover:text-primary hover:bg-primary-50 transition-colors"
              >
                {language === "ur" ? link.labelUr : link.label}
              </Link>
            ))}

            <div className="flex items-center gap-2 px-3 pt-2 border-t border-gray-100">
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg text-gray-600 hover:text-primary hover:bg-primary-50 transition-colors"
              >
                <Globe className="w-4 h-4" />
                <span>{language === "en" ? "اردو" : "EN"}</span>
              </button>

              {session ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-center gap-1.5 btn-primary text-sm py-2 px-4"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
