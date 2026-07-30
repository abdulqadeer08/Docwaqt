"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, Menu, X, Globe, LogIn, LogOut, User, Stethoscope, ArrowLeft, Sun, Moon } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useThemeStore } from "@/store/useThemeStore";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/",          label: "Home",        labelUr: "ہوم" },
  { href: "/about",     label: "About Us",    labelUr: "ہمارے بارے میں" },
];

export function Navbar() {
  const router   = useRouter();
  const pathname = usePathname();
  const { session, language, setLanguage, clearSession } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();

  const isHomePage = pathname === "/";

  const [isScrolled,    setIsScrolled]    = useState(false);
  const [isMobileOpen,  setIsMobileOpen]  = useState(false);
  const [searchQuery,   setSearchQuery]   = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  /* ── Scroll glass effect ── */
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* ── Close mobile menu on route change ── */
  useEffect(() => { setIsMobileOpen(false); }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsMobileOpen(false);
    }
  };

  const handleLogout = async () => {
    setIsMobileOpen(false); // Close menu instantly on mobile
    const supabase = createClient();
    await supabase.auth.signOut();
    clearSession();
    window.location.href = "/login?logged_out=true";
  };

  const toggleLanguage = () => setLanguage(language === "en" ? "ur" : "en");

  const isActive = (href: string) => pathname === href;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          isScrolled
            ? "bg-[#0A1A12]/90 backdrop-blur-xl shadow-lg border-b border-[#1A6B3C]/30 py-1"
            : "bg-gradient-to-r from-[#0A1A12] to-[#0F5C34] shadow-md border-b border-transparent py-2"
        )}
      >
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* ── Back Button & Logo ── */}
            <div className="flex items-center gap-3 lg:gap-5 flex-shrink-0">
              {pathname !== "/" && (
                <button
                  onClick={() => router.back()}
                  className="flex p-2 lg:p-2.5 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 hover:scale-105"
                  aria-label="Go back"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <Link href="/" className="flex items-center gap-3 group">
                <div
                  className="relative w-10 h-10 rounded-2xl flex items-center justify-center shadow-md
                             group-hover:shadow-lg transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 overflow-hidden bg-white/10"
                >
                  <div className="absolute inset-0 bg-[url('/noise.png')] opacity-20 mix-blend-overlay" />
                  <Stethoscope className="w-5 h-5 text-emerald-400 relative z-10" strokeWidth={2.5} />
                </div>
                <div className="flex flex-col leading-none">
                  <span className="font-extrabold text-white text-xl tracking-tight group-hover:text-emerald-400 transition-colors">
                    Doctor<span className="text-emerald-400">Waqt</span>
                  </span>
                  <span className="text-[10px] text-emerald-300/80 font-bold tracking-widest uppercase hidden sm:block mt-0.5">
                    سہی ڈاکٹر، سہی وقت
                  </span>
                </div>
              </Link>
            </div>

            {/* ── Desktop Search (hidden on homepage since hero has its own) ── */}
            {!isHomePage && (
              <form
                onSubmit={handleSearch}
                className="hidden lg:flex flex-1 max-w-md mx-8"
              >
                <div
                  className={cn(
                    "relative w-full rounded-full transition-all duration-300 border overflow-hidden flex items-center",
                    searchFocused
                      ? "border-emerald-400/50 ring-4 ring-emerald-400/10 bg-[#0F5C34]/40 shadow-inner"
                      : "border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20"
                  )}
                >
                  <div className="pl-4 pr-2 text-gray-400">
                    <Search className={cn("w-4 h-4 transition-colors duration-300", searchFocused ? "text-emerald-400" : "text-white/60")} />
                  </div>
                  <input
                    ref={searchRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setSearchFocused(false)}
                    placeholder={
                      language === "ur"
                        ? "ڈاکٹر یا ہسپتال..."
                        : "Search doctors, hospitals, specialties..."
                    }
                    className={cn(
                      "w-full pr-4 py-2.5 text-sm bg-transparent",
                      "focus:outline-none text-white placeholder:text-white/50 font-medium",
                      language === "ur" && "font-urdu text-right"
                    )}
                  />
                  <button type="submit" className="hidden" />
                </div>
              </form>
            )}

            {/* ── Desktop Nav Links ── */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-4 py-2 text-sm font-bold rounded-xl transition-all duration-300",
                    isActive(link.href)
                      ? "text-emerald-400 bg-emerald-400/10"
                      : "text-gray-300 hover:text-white hover:bg-white/10",
                    language === "ur" && "font-urdu text-base"
                  )}
                >
                  {language === "ur" ? link.labelUr : link.label}
                </Link>
              ))}

              <div className="w-px h-6 bg-white/20 mx-2" />

              {/* Language Toggle — with visible label */}
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-1.5 px-3 h-10 rounded-xl
                           text-gray-300 hover:text-white hover:bg-white/10
                           transition-all duration-300 text-xs font-bold"
                title="Toggle language"
              >
                <Globe className="w-4 h-4" />
                <span>{language === "en" ? "اردو" : "EN"}</span>
              </button>

              {/* Theme Toggle (Dark / Light mode) */}
              <button
                onClick={toggleTheme}
                className="flex items-center justify-center w-10 h-10 rounded-xl
                           text-gray-300 hover:text-amber-300 hover:bg-white/10
                           transition-all duration-300"
                title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-400 animate-scale-in" />
                ) : (
                  <Moon className="w-4 h-4 text-emerald-300 animate-scale-in" />
                )}
              </button>

              {/* Auth */}
              <div className="flex items-center gap-2 pl-2">
                {session ? (
                  <>
                    {session.role && (
                      <Link
                        href="/admin/dashboard"
                        className="flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl
                                   text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400/20 hover:scale-105 transition-all duration-300"
                      >
                        <User className="w-4 h-4" />
                        <span>Dashboard</span>
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center justify-center w-10 h-10 rounded-xl
                                 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-300"
                      title="Logout"
                    >
                      <LogOut className="w-5 h-5" />
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/search"
                      className="group flex items-center gap-2 text-sm font-bold py-2.5 px-5 rounded-xl text-white bg-gradient-to-r from-emerald-600/30 to-teal-600/30 border border-emerald-400/40 hover:border-emerald-400 hover:bg-emerald-500/20 hover:scale-105 shadow-[0_0_15px_rgba(16,185,129,0.15)] transition-all duration-300"
                    >
                      <Search className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                      <span>{language === "ur" ? "ڈاکٹر تلاش کریں" : "Find Doctor"}</span>
                    </Link>
                    <Link
                      href="/login"
                      className="flex items-center gap-2 text-sm font-bold py-2.5 px-5 ml-1 rounded-xl text-[#0A1A12] bg-emerald-400 hover:bg-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.35)] hover:scale-105 transition-all duration-300"
                    >
                      <Stethoscope className="w-4 h-4" />
                      <span>{language === "ur" ? "ڈاکٹر لاگ ان" : "Doctor Login"}</span>
                    </Link>
                  </>
                )}
              </div>
            </nav>

            {/* ── Mobile Menu Button ── */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={toggleTheme}
                className="flex items-center justify-center p-2 rounded-full text-gray-300 hover:bg-white/10 transition-colors"
                title="Toggle Dark Mode"
              >
                {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-emerald-300" />}
              </button>
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-gray-300 hover:bg-white/10 transition-colors text-xs font-bold"
              >
                <Globe className="w-4 h-4" />
                <span>{language === "en" ? "اردو" : "EN"}</span>
              </button>
              <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className="p-2 rounded-full text-white bg-white/10 hover:bg-white/20 transition-colors"
                aria-label="Toggle menu"
              >
                {isMobileOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Menu Dropdown ── */}
        <div 
          className={cn(
            "md:hidden absolute top-full left-0 right-0 bg-[#0A1A12] border-b border-[#1A6B3C]/30 shadow-2xl transition-all duration-300 ease-in-out overflow-hidden origin-top",
            isMobileOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
          )}
        >
          <div className="p-5 space-y-6">
            {/* Mobile Search */}
            <form onSubmit={handleSearch}>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-white/50" />
                </div>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search doctors, specialties..."
                  className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-sm text-white placeholder-white/50 focus:border-emerald-400 focus:bg-white/10 focus:ring-4 focus:ring-emerald-400/20 transition-all font-medium"
                />
              </div>
            </form>

            {/* Mobile Nav Links */}
            <nav className="flex flex-col space-y-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileOpen(false)}
                  className={cn(
                    "flex items-center px-4 py-3.5 text-base font-bold rounded-2xl transition-colors",
                    isActive(link.href)
                      ? "text-emerald-400 bg-emerald-400/10"
                      : "text-gray-300 hover:text-white hover:bg-white/10"
                  )}
                >
                  {language === "ur" ? link.labelUr : link.label}
                </Link>
              ))}
            </nav>

            {/* Mobile Auth row */}
            <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
              {session ? (
                <>
                  {session.role && (
                    <Link
                      href="/admin/dashboard"
                      onClick={() => setIsMobileOpen(false)}
                      className="flex justify-center items-center gap-2 px-4 py-3.5 w-full text-base font-bold rounded-2xl text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400/20 transition-colors"
                    >
                      <User className="w-5 h-5" />
                      <span>Dashboard</span>
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex justify-center items-center gap-2 px-4 py-3 w-full text-sm font-bold rounded-2xl text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/search"
                    onClick={() => setIsMobileOpen(false)}
                    className="flex justify-center items-center gap-2 py-3.5 px-4 w-full rounded-2xl text-base font-bold text-white bg-white/10 border border-white/20 hover:bg-white/20 transition-all"
                  >
                    <Search className="w-5 h-5" />
                    <span>{language === "ur" ? "ڈاکٹر تلاش کریں" : "Find Doctor"}</span>
                  </Link>
                  <Link
                    href="/login"
                    onClick={() => setIsMobileOpen(false)}
                    className="flex justify-center items-center gap-2 py-3.5 px-4 w-full rounded-2xl text-base font-bold text-[#0A1A12] bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.2)] transition-all"
                  >
                    <Stethoscope className="w-5 h-5" />
                    <span>{language === "ur" ? "ڈاکٹر لاگ ان" : "Doctor Login"}</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
