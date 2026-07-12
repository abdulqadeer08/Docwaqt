"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, Menu, X, Globe, LogIn, LogOut, User, ChevronDown, Stethoscope, ArrowLeft } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/search",    label: "Find Doctor", labelUr: "ڈاکٹر تلاش کریں" },
  { href: "/hospitals", label: "Hospitals",   labelUr: "ہسپتال" },
  { href: "/about",     label: "About",       labelUr: "ہمارے بارے میں" },
];

export function Navbar() {
  const router   = useRouter();
  const pathname = usePathname();
  const { session, language, setLanguage, clearSession } = useAuthStore();

  const [isScrolled,    setIsScrolled]    = useState(false);
  const [isMobileOpen,  setIsMobileOpen]  = useState(false);
  const [searchQuery,   setSearchQuery]   = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  /* ── Scroll glass effect ── */
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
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
    }
  };

  const handleLogout = async () => {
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
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          isScrolled
            ? "glass shadow-sm border-b border-white/40"
            : "bg-white border-b border-[#E2E8F0]"
        )}
      >
        <div className="container-custom">
          <div className="flex items-center justify-between h-[68px]">

            {/* ── Back Button & Logo ── */}
            <div className="flex items-center gap-2 lg:gap-3 flex-shrink-0">
              {pathname !== "/" && (
                <button
                  onClick={() => router.back()}
                  className="p-1.5 md:p-2 rounded-xl text-[#64748B] hover:text-[#0F5C34] hover:bg-[#0F5C34]/10 transition-colors"
                  aria-label="Go back"
                >
                  <ArrowLeft className="w-5 h-5 md:w-5 md:h-5" />
                </button>
              )}
              <Link href="/" className="flex items-center gap-2.5 group">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm
                             group-hover:shadow-md transition-all duration-300 group-hover:scale-105"
                  style={{ background: "linear-gradient(135deg, #0F5C34 0%, #1A7A48 100%)" }}
                >
                  <Stethoscope className="w-5 h-5 text-white" strokeWidth={2} />
                </div>
                <div className="flex flex-col leading-none">
                  <span className="font-bold text-[#0F172A] text-[17px] tracking-tight">
                    Doctor<span className="text-[#0F5C34]">Waqt</span>
                  </span>
                  <span className="text-[9px] text-[#0F5C34] font-semibold tracking-widest uppercase hidden sm:block">
                    سہی ڈاکٹر، سہی وقت
                  </span>
                </div>
              </Link>
            </div>

            {/* ── Desktop Search ── */}
            <form
              onSubmit={handleSearch}
              className="hidden md:flex flex-1 max-w-sm mx-6"
            >
              <div
                className={cn(
                  "relative w-full rounded-full border transition-all duration-200",
                  searchFocused
                    ? "border-[#0F5C34] ring-2 ring-[#0F5C34]/15 bg-white shadow-sm"
                    : "border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1]"
                )}
              >
                <Search
                  className={cn(
                    "absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors",
                    searchFocused ? "text-[#0F5C34]" : "text-[#94A3B8]"
                  )}
                />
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
                      : "Doctor, specialty, hospital..."
                  }
                  className={cn(
                    "w-full pl-10 pr-4 py-2.5 text-sm rounded-full bg-transparent",
                    "focus:outline-none text-[#0F172A] placeholder:text-[#94A3B8]",
                    language === "ur" && "font-urdu text-right"
                  )}
                />
              </div>
            </form>

            {/* ── Desktop Nav Links ── */}
            <nav className="hidden md:flex items-center gap-0.5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-3.5 py-2 text-sm font-medium rounded-lg transition-all duration-200",
                    isActive(link.href)
                      ? "text-[#0F5C34] bg-[#0F5C34]/7"
                      : "text-[#334155] hover:text-[#0F5C34] hover:bg-[#0F5C34]/5",
                    language === "ur" && "font-urdu"
                  )}
                >
                  {language === "ur" ? link.labelUr : link.label}
                  {isActive(link.href) && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-[#0F5C34] rounded-full" />
                  )}
                </Link>
              ))}

              {/* Language Toggle */}
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg
                           text-[#334155] hover:text-[#0F5C34] hover:bg-[#0F5C34]/5
                           transition-all duration-150 ml-1"
                title="Toggle language"
              >
                <Globe className="w-4 h-4" />
                <span className="text-xs">{language === "en" ? "اردو" : "EN"}</span>
              </button>

              {/* Auth */}
              <div className="ml-2 pl-2 border-l border-[#E2E8F0]">
                {session ? (
                  <div className="flex items-center gap-1.5">
                    {session.role && (
                      <Link
                        href="/admin/dashboard"
                        className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg
                                   text-[#0F5C34] bg-[#0F5C34]/8 hover:bg-[#0F5C34]/14 transition-all"
                      >
                        <User className="w-4 h-4" />
                        <span>Dashboard</span>
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg
                                 text-[#64748B] hover:text-red-600 hover:bg-red-50 transition-all duration-150"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{language === "ur" ? "لاگ آؤٹ" : "Logout"}</span>
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="btn-primary text-sm py-2 px-4"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{language === "ur" ? "لاگ ان" : "Sign In"}</span>
                  </Link>
                )}
              </div>
            </nav>

            {/* ── Mobile Menu Button ── */}
            <button
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className="md:hidden p-2 rounded-xl text-[#334155] hover:text-[#0F5C34]
                         hover:bg-[#0F5C34]/7 transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        {isMobileOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white animate-slide-down">
            {/* Mobile Search */}
            <div className="px-4 pt-4 pb-3">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search doctors, specialties..."
                    className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-[#E2E8F0]
                               bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#0F5C34]/20
                               focus:border-[#0F5C34] transition-all"
                  />
                </div>
              </form>
            </div>

            {/* Mobile Nav Links */}
            <nav className="px-4 pb-3 space-y-1">
              {NAV_LINKS.map((link, i) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-colors",
                    "animate-fade-in-up",
                    isActive(link.href)
                      ? "text-[#0F5C34] bg-[#0F5C34]/8"
                      : "text-[#334155] hover:text-[#0F5C34] hover:bg-[#0F5C34]/5"
                  )}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  {language === "ur" ? link.labelUr : link.label}
                </Link>
              ))}
            </nav>

            {/* Mobile Footer row */}
            <div className="px-4 pb-4 pt-3 border-t border-[#F1F5F9] flex items-center gap-2 flex-wrap">
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-full
                           border border-[#E2E8F0] text-[#334155] hover:text-[#0F5C34]
                           hover:border-[#0F5C34]/30 transition-colors"
              >
                <Globe className="w-4 h-4" />
                <span>{language === "en" ? "اردو" : "EN"}</span>
              </button>

              {session ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-full
                             border border-red-100 text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  className="btn-primary text-sm py-2 px-5 ml-auto"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
