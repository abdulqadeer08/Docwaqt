"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Search,
  MapPin,
  Clock,
  Star,
  ChevronRight,
  Shield,
  CheckCircle2,
  Zap,
  ArrowRight,
  Heart,
  Users,
  Building2,
  HeartPulse,
} from "lucide-react";
import { SPECIALTIES, SPECIALTY_ICONS } from "@/types";
import { LiveDoctors } from "@/components/public/LiveDoctors";
import { HeroSearchForm } from "@/components/public/HeroSearchForm";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";

const QUICK_CITIES = [
  "Karachi",
  "Lahore",
  "Islamabad",
  "Rawalpindi",
  "Peshawar",
];

const SPECIALTY_COLORS: Record<string, string> = {
  "General Physician": "from-emerald-50 to-emerald-100",
  Cardiologist:        "from-red-50 to-rose-100",
  Dermatologist:       "from-pink-50 to-pink-100",
  Neurologist:         "from-violet-50 to-purple-100",
  Orthopedic:          "from-blue-50 to-blue-100",
  Pediatrician:        "from-yellow-50 to-amber-100",
  Gynecologist:        "from-fuchsia-50 to-pink-100",
  Psychiatrist:        "from-indigo-50 to-indigo-100",
  Ophthalmologist:     "from-cyan-50 to-teal-100",
  ENT:                 "from-orange-50 to-orange-100",
  Urologist:           "from-sky-50 to-sky-100",
  Gastroenterologist:  "from-lime-50 to-green-100",
};

export function HomePageClient() {
  const { language } = useAuthStore();
  const isUr = language === "ur";

  const STATS = [
    { value: "500+", label: isUr ? "تصدیق شدہ ڈاکٹرز" : "Verified Doctors", icon: Users },
    { value: "50+",  label: isUr ? "پارٹنر ہسپتال" : "Partner Hospitals", icon: Building2 },
    { value: "10",   label: isUr ? "شہروں میں سروس" : "Cities Covered",   icon: MapPin },
    { value: "24/7", label: isUr ? "AI اسسٹنٹ" : "AI Assistant",     icon: Zap },
  ];

  const TRUST_ITEMS = [
    { icon: Shield,       text: isUr ? "تصدیق شدہ ڈاکٹرز" : "Verified Doctors" },
    { icon: CheckCircle2, text: isUr ? "PMDC رجسٹرڈ" : "PMDC Registered" },
    { icon: Star,         text: isUr ? "مریضوں کی آراء" : "Patient Reviewed" },
    { icon: Clock,        text: isUr ? "لائیو شیڈول" : "Real-time Schedules" },
  ];

  return (
    <div className="pt-[68px]">
      {/* ═══ HERO SECTION ═══════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden hero-gradient min-h-[620px] flex items-center">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl animate-float-slow" />
          <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl animate-float" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-white/3 rounded-full blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
        </div>

        <div className="container-custom relative z-10 py-16 md:py-20">
          <div className={cn("grid md:grid-cols-2 gap-10 items-center", isUr && "text-right")}>
            {/* ── Left: Copy ── */}
            <div className={cn(isUr && "order-1 md:order-2")}>
              {/* Eyebrow badge */}
              <div className="inline-flex items-center gap-2 bg-white/12 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6 animate-fade-in">
                <span className="w-2 h-2 bg-[#F59E0B] rounded-full animate-pulse" />
                <span className={cn("text-white/90 text-xs font-semibold tracking-wide", isUr ? "font-urdu text-sm" : "uppercase")}>
                  {isUr ? "پاکستان کا نمبر 1 ڈاکٹر ٹائم ٹیبل پلیٹ فارم" : "Pakistan's #1 Doctor Timetable Platform"}
                </span>
              </div>

              {/* Heading */}
              <h1 className={cn("text-4xl md:text-5xl lg:text-[56px] font-bold text-white mb-4 leading-[1.2] animate-fade-in-up", isUr && "font-urdu")}>
                {isUr ? "اپنے قریب " : "Find the "}
                <span className="relative inline-block">
                  <span className="text-[#F59E0B]">{isUr ? "بہترین ڈاکٹر" : "Best Doctor"}</span>
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#F59E0B]/50 rounded-full" />
                </span>
                {isUr ? " تلاش کریں" : " Near You"}
              </h1>

              <p className={cn("text-white/80 mb-2 animate-fade-in-up-delay-1", isUr ? "font-urdu text-2xl" : "text-xl font-urdu")}>
                سہی ڈاکٹر، سہی وقت
              </p>
              <p className={cn("text-white/70 text-base md:text-lg mb-8 leading-relaxed animate-fade-in-up-delay-2 max-w-lg", isUr && "font-urdu text-xl ml-auto")}>
                {isUr 
                  ? "تصدیق شدہ ڈاکٹر تلاش کریں، ان کا لائیو ٹائم ٹیبل دیکھیں اور AI کے ذریعے طبی مشورہ حاصل کریں۔" 
                  : "Find verified doctors, check their real-time timetables, and get AI-powered healthcare guidance — all in one place."}
              </p>

              {/* Search Box */}
              <div className={cn("bg-white rounded-2xl p-2 shadow-2xl max-w-xl mb-6 animate-fade-in-up-delay-3", isUr && "ml-auto")}>
                <HeroSearchForm quickCities={QUICK_CITIES} />
              </div>

              {/* Quick City Chips */}
              <div className={cn("flex flex-wrap gap-2 animate-fade-in-up-delay-4", isUr && "justify-end")}>
                <span className={cn("text-white/50 text-xs flex items-center gap-1", isUr && "font-urdu text-base")}>
                  <MapPin className="w-3 h-3" /> {isUr ? "اہم شہر:" : "Quick:"}
                </span>
                {QUICK_CITIES.map((city) => (
                  <Link
                    key={city}
                    href={`/search?city=${city}`}
                    className="bg-white/10 hover:bg-white/20 border border-white/15 hover:border-white/30 text-white text-xs font-medium px-3.5 py-1.5 rounded-full transition-all duration-150"
                  >
                    {city}
                  </Link>
                ))}
              </div>

              {/* Trust strip */}
              <div className={cn("mt-8 flex flex-wrap gap-x-5 gap-y-2", isUr && "justify-end")}>
                {TRUST_ITEMS.map(({ icon: Icon, text }) => (
                  <div key={text} className={cn("flex items-center gap-1.5 text-white/70 text-xs font-medium", isUr && "font-urdu text-sm")}>
                    <Icon className="w-3.5 h-3.5 text-[#F59E0B]" />
                    {text}
                  </div>
                ))}
              </div>
            </div>

            {/* ── Right: Illustration ── */}
            <div className={cn("hidden md:flex items-center justify-center animate-fade-in-right", isUr && "order-2 md:order-1")}>
              <div className="relative w-full max-w-md">
                <div className="absolute -top-6 -left-6 glass-dark rounded-2xl px-4 py-3 animate-float border border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-green-400/20 rounded-full flex items-center justify-center">
                      <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse" />
                    </div>
                    <div className={cn(isUr && "text-right")}>
                      <div className={cn("text-white text-xs font-semibold", isUr && "font-urdu text-sm")}>
                        {isUr ? "245 ڈاکٹرز" : "245 Doctors"}
                      </div>
                      <div className={cn("text-white/60 text-[10px]", isUr && "font-urdu text-xs")}>
                        {isUr ? "ابھی دستیاب" : "Available Now"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute -bottom-4 -right-4 glass-dark rounded-2xl px-4 py-3 animate-float-slow border border-white/10">
                  <div className={cn("flex items-center gap-2", isUr && "justify-end")}>
                    <div className="flex">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />
                      ))}
                    </div>
                    <div className="text-white text-xs font-semibold">4.9 / 5</div>
                  </div>
                  <div className={cn("text-white/60 text-[10px] mt-0.5", isUr && "font-urdu text-xs text-right")}>
                    {isUr ? "12,000+ مریضوں کی آراء" : "From 12,000+ reviews"}
                  </div>
                </div>

                <Image
                  src="/hero-doctor.png"
                  alt="DoctorWaqt"
                  width={460}
                  height={380}
                  priority
                  className="w-full rounded-3xl shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ STATS BAR ══════════════════════════════════════════════════════ */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="container-custom py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="stat-card group">
                <div className="w-10 h-10 rounded-xl bg-[#0F5C34]/8 flex items-center justify-center mx-auto mb-3 group-hover:bg-[#0F5C34]/15 transition-colors">
                  <Icon className="w-5 h-5 text-[#0F5C34]" />
                </div>
                <div className="text-3xl md:text-4xl font-black gradient-text mb-1">
                  {value}
                </div>
                <div className={cn("text-xs font-semibold text-[#64748B]", isUr ? "font-urdu text-base" : "uppercase tracking-wider")}>
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ AVAILABLE NOW ══════════════════════════════════════════════════ */}
      <section className="section bg-[#F8FAFC]">
        <div className="container-custom">
          <div className={cn("flex items-end justify-between mb-10", isUr && "flex-row-reverse")}>
            <div className={cn(isUr && "text-right")}>
              <div className={cn("section-eyebrow", isUr && "flex-row-reverse")}>
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                {isUr ? "ابھی کی دستیابی" : "Live Availability"}
              </div>
              <h2 className={cn("section-title mb-2", isUr && "font-urdu")}>
                {isUr ? "وہ ڈاکٹرز جو " : "Available "}
                <span className="gradient-text">{isUr ? "ابھی دستیاب ہیں" : "Right Now"}</span>
              </h2>
              <p className={cn("section-subtitle max-w-md", isUr && "font-urdu ml-auto")}>
                {isUr ? "وہ ڈاکٹر جو ابھی ڈیوٹی پر ہیں اور مریضوں کو دیکھنے کے لیے تیار ہیں" : "Doctors currently on shift and ready to see patients"}
              </p>
            </div>
            <Link
              href="/search?available_now=true"
              className={cn("hidden sm:flex items-center gap-1.5 text-sm font-semibold text-[#0F5C34] hover:text-[#0A3E23] transition-colors group", isUr && "font-urdu text-lg flex-row-reverse")}
            >
              {isUr ? "سب دیکھیں" : "View all"}
              {isUr ? (
                <ArrowRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" />
              ) : (
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              )}
            </Link>
          </div>

          <LiveDoctors />

          <div className="mt-6 text-center sm:hidden">
            <Link href="/search?available_now=true" className={cn("btn-secondary", isUr && "font-urdu text-lg")}>
              {isUr ? "تمام دستیاب ڈاکٹر دیکھیں" : "View All Available Doctors"}
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ BROWSE BY SPECIALTY ════════════════════════════════════════════ */}
      <section className="section bg-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <div className={cn("section-eyebrow justify-center", isUr && "flex-row-reverse")}>
              <HeartPulse className="w-3.5 h-3.5" />
              {isUr ? "تمام بیماریاں" : "All Specialties"}
            </div>
            <h2 className={cn("section-title", isUr && "font-urdu")}>
              {isUr ? "بیماری کے لحاظ سے " : "Browse by "}
              <span className="gradient-text">{isUr ? "تلاش کریں" : "Specialty"}</span>
            </h2>
            <p className={cn("section-subtitle max-w-lg mx-auto", isUr && "font-urdu")}>
              {isUr ? "اپنی صحت کے لیے بہترین اسپیشلسٹ تلاش کریں" : "Find the right specialist for your healthcare needs"}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
            {SPECIALTIES.map((specialty) => {
              const colorClass = SPECIALTY_COLORS[specialty] || "from-gray-50 to-gray-100";
              return (
                <Link
                  key={specialty}
                  href={`/search?specialty=${encodeURIComponent(specialty)}`}
                  className="specialty-card"
                >
                  <div className={`specialty-card-icon bg-gradient-to-br ${colorClass}`}>
                    <span>{SPECIALTY_ICONS[specialty]}</span>
                  </div>
                  <span className="text-xs font-semibold text-[#334155] group-hover:text-[#0F5C34] leading-tight text-center">
                    {specialty}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══════════════════════════════════════════════════ */}
      <section className="section bg-[#F8FAFC]">
        <div className="container-custom">
          <div className="text-center mb-12">
            <div className={cn("section-eyebrow justify-center", isUr && "flex-row-reverse")}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isUr ? "آسان طریقہ" : "Simple Process"}
            </div>
            <h2 className={cn("section-title", isUr && "font-urdu")}>
              <span className="gradient-text">DoctorWaqt</span> {isUr ? "کیسے کام کرتا ہے؟" : "Works"}
            </h2>
          </div>

          <div className={cn("grid md:grid-cols-3 gap-6", isUr && "direction-rtl")}>
            {[
              {
                step: isUr ? "۰۱" : "01",
                icon: Search,
                title: isUr ? "ڈاکٹر تلاش کریں" : "Search & Filter",
                desc: isUr ? "ڈاکٹر کے نام، بیماری یا شہر سے تلاش کریں۔" : "Search by doctor name, specialty, or city. Use filters to narrow down by availability.",
                color: "from-emerald-500 to-teal-500",
              },
              {
                step: isUr ? "۰۲" : "02",
                icon: Clock,
                title: isUr ? "ٹائم ٹیبل دیکھیں" : "Check Timetable",
                desc: isUr ? "لائیو شیڈول دیکھیں۔ کال کیے بغیر جانیں کہ ڈاکٹر کب دستیاب ہے۔" : "View real-time schedules. See exactly when your doctor is available — no phone calls needed.",
                color: "from-blue-500 to-indigo-500",
              },
              {
                step: isUr ? "۰۳" : "03",
                icon: Heart,
                title: isUr ? "علاج کروائیں" : "Get Care",
                desc: isUr ? "مریضوں کی آراء پڑھیں اور اپنے لیے بہترین ڈاکٹر کا انتخاب کریں۔" : "Visit with confidence. Read verified patient reviews to choose the best doctor for you.",
                color: "from-amber-500 to-orange-500",
              },
            ].map(({ step, icon: Icon, title, desc, color }) => (
              <div key={step} className={cn("card p-7 relative overflow-hidden group hover:border-[#0F5C34]/20 transition-all duration-300", isUr && "text-right")}>
                <div className={cn("absolute -top-4 text-[80px] font-black text-[#F8FAFC] select-none pointer-events-none leading-none", isUr ? "-left-4" : "-right-4")}>
                  {step}
                </div>
                <div className={cn("w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center mb-5 shadow-sm group-hover:shadow-md transition-shadow", color, isUr && "ml-auto")}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className={cn("text-lg font-bold text-[#0F172A] mb-2", isUr && "font-urdu text-xl")}>{title}</h3>
                <p className={cn("text-sm text-[#64748B] leading-relaxed", isUr && "font-urdu text-base")}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA SECTION ════════════════════════════════════════════════════ */}
      <section
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #062619 0%, #0F5C34 50%, #0D9488 100%)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="container-custom py-20 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-6 border border-white/20">
              <Star className="w-8 h-8 text-[#F59E0B] fill-[#F59E0B]" />
            </div>
            <h2 className={cn("text-3xl md:text-4xl font-bold text-white mb-4", isUr && "font-urdu")}>
              {isUr ? "کیا آپ ایک ڈاکٹر ہیں؟" : "Are you a healthcare professional?"}
            </h2>
            <p className={cn("text-white/75 text-lg mb-10 max-w-xl mx-auto leading-relaxed", isUr && "font-urdu text-xl")}>
              {isUr 
                ? "اپنا شیڈول مینج کرنے اور زیادہ مریضوں تک پہنچنے کے لیے ڈاکٹروقت جوائن کریں۔" 
                : "Join DoctorWaqt to manage your schedule, reach more patients, and provide better healthcare access across Pakistan."}
            </p>
            <div className={cn("flex flex-col sm:flex-row gap-4 justify-center", isUr && "flex-row-reverse")}>
              <Link
                href="/signup"
                className={cn("inline-flex items-center justify-center gap-2 bg-white text-[#0F5C34] hover:bg-[#F8FAFC] font-semibold px-8 py-3.5 rounded-xl transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5", isUr && "font-urdu text-lg flex-row-reverse")}
              >
                {isUr ? "بطور ڈاکٹر شامل ہوں" : "Join as a Doctor"}
                {isUr ? <ChevronRight className="w-4 h-4 rotate-180" /> : <ChevronRight className="w-4 h-4" />}
              </Link>
              <Link
                href="/search"
                className={cn("btn-ghost px-8 py-3.5", isUr && "font-urdu text-lg")}
              >
                {isUr ? "مریض کے طور پر آگے بڑھیں" : "Find a Doctor Instead"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
