import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "DoctorWaqt — Find the Right Doctor",
  description:
    "Pakistan's largest doctor scheduling platform. Find doctors in your city and check their availability.",
};

const QUICK_CITIES = [
  "Karachi",
  "Lahore",
  "Islamabad",
  "Rawalpindi",
  "Peshawar",
];

const STATS = [
  { value: "500+", label: "Verified Doctors", icon: Users },
  { value: "50+",  label: "Partner Hospitals", icon: Building2 },
  { value: "10",   label: "Cities Covered",   icon: MapPin },
  { value: "24/7", label: "AI Assistant",     icon: Zap },
];

const TRUST_ITEMS = [
  { icon: Shield,       text: "Verified Doctors" },
  { icon: CheckCircle2, text: "PMDC Registered" },
  { icon: Star,         text: "Patient Reviewed" },
  { icon: Clock,        text: "Real-time Schedules" },
];

// Specialty color themes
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

export default function HomePage() {
  return (
    <div className="pt-[68px]">

      {/* ═══ HERO SECTION ═══════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden hero-gradient min-h-[620px] flex items-center">

        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl animate-float-slow" />
          <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl animate-float" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-white/3 rounded-full blur-3xl" />
          {/* Grid pattern overlay */}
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
          <div className="grid md:grid-cols-2 gap-10 items-center">

            {/* ── Left: Copy ── */}
            <div>
              {/* Eyebrow badge */}
              <div className="inline-flex items-center gap-2 bg-white/12 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6 animate-fade-in">
                <span className="w-2 h-2 bg-[#F59E0B] rounded-full animate-pulse" />
                <span className="text-white/90 text-xs font-semibold tracking-wide uppercase">
                  Pakistan&apos;s #1 Doctor Timetable Platform
                </span>
              </div>

              {/* Heading */}
              <h1 className="text-4xl md:text-5xl lg:text-[56px] font-bold text-white mb-4 leading-[1.15] animate-fade-in-up">
                Find the{" "}
                <span className="relative inline-block">
                  <span className="text-[#F59E0B]">Best Doctor</span>
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#F59E0B]/50 rounded-full" />
                </span>
                {" "}Near You
              </h1>

              <p className="text-xl font-urdu text-white/80 mb-2 animate-fade-in-up-delay-1">
                سہی ڈاکٹر، سہی وقت
              </p>
              <p className="text-white/70 text-base md:text-lg mb-8 max-w-lg leading-relaxed animate-fade-in-up-delay-2">
                Find verified doctors, check their real-time timetables, and get
                AI-powered healthcare guidance — all in one place.
              </p>

              {/* Search Box */}
              <div className="bg-white rounded-2xl p-2 shadow-2xl max-w-xl mb-6 animate-fade-in-up-delay-3">
                <form action="/search" method="GET" className="flex flex-col sm:flex-row gap-2">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
                    <input
                      type="text"
                      name="q"
                      placeholder="Doctor name, specialty..."
                      className="w-full pl-11 pr-4 py-3 text-[#0F172A] rounded-xl focus:outline-none
                                 focus:ring-2 focus:ring-[#0F5C34]/20 text-sm placeholder:text-[#94A3B8]"
                    />
                  </div>
                  <div className="relative flex-shrink-0">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                    <select
                      name="city"
                      className="pl-9 pr-7 py-3 text-[#334155] bg-[#F8FAFC] rounded-xl text-sm
                                 focus:outline-none focus:ring-2 focus:ring-[#0F5C34]/20 appearance-none
                                 cursor-pointer min-w-[150px] border border-[#E2E8F0]"
                    >
                      <option value="">All Cities</option>
                      {QUICK_CITIES.map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="btn-primary py-3 px-6 text-sm whitespace-nowrap rounded-xl"
                  >
                    Search
                  </button>
                </form>
              </div>

              {/* Quick City Chips */}
              <div className="flex flex-wrap gap-2 animate-fade-in-up-delay-4">
                <span className="text-white/50 text-xs flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Quick:
                </span>
                {QUICK_CITIES.map((city) => (
                  <Link
                    key={city}
                    href={`/search?city=${city}`}
                    className="bg-white/10 hover:bg-white/20 border border-white/15 hover:border-white/30
                               text-white text-xs font-medium px-3.5 py-1.5 rounded-full transition-all duration-150"
                  >
                    {city}
                  </Link>
                ))}
              </div>

              {/* Trust strip */}
              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
                {TRUST_ITEMS.map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-1.5 text-white/70 text-xs font-medium">
                    <Icon className="w-3.5 h-3.5 text-[#F59E0B]" />
                    {text}
                  </div>
                ))}
              </div>
            </div>

            {/* ── Right: Illustration ── */}
            <div className="hidden md:flex items-center justify-center animate-fade-in-right">
              <div className="relative w-full max-w-md">
                {/* Floating card */}
                <div className="absolute -top-6 -left-6 glass-dark rounded-2xl px-4 py-3 animate-float border border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-green-400/20 rounded-full flex items-center justify-center">
                      <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse" />
                    </div>
                    <div>
                      <div className="text-white text-xs font-semibold">245 Doctors</div>
                      <div className="text-white/60 text-[10px]">Available Now</div>
                    </div>
                  </div>
                </div>

                {/* Floating rating card */}
                <div className="absolute -bottom-4 -right-4 glass-dark rounded-2xl px-4 py-3 animate-float-slow border border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />
                      ))}
                    </div>
                    <div className="text-white text-xs font-semibold">4.9 / 5</div>
                  </div>
                  <div className="text-white/60 text-[10px] mt-0.5">From 12,000+ reviews</div>
                </div>

                <Image
                  src="/hero-doctor.png"
                  alt="DoctorWaqt — Find the right doctor"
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
                <div className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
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
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="section-eyebrow">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Live Availability
              </div>
              <h2 className="section-title mb-2">
                Available <span className="gradient-text">Right Now</span>
              </h2>
              <p className="section-subtitle max-w-md">
                Doctors currently on shift and ready to see patients
              </p>
            </div>
            <Link
              href="/search?available_now=true"
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-[#0F5C34]
                         hover:text-[#0A3E23] transition-colors group"
            >
              View all
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <LiveDoctors />

          <div className="mt-6 text-center sm:hidden">
            <Link href="/search?available_now=true" className="btn-secondary">
              View All Available Doctors
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ BROWSE BY SPECIALTY ════════════════════════════════════════════ */}
      <section className="section bg-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <div className="section-eyebrow justify-center">
              <HeartPulse className="w-3.5 h-3.5" />
              All Specialties
            </div>
            <h2 className="section-title">
              Browse by <span className="gradient-text">Specialty</span>
            </h2>
            <p className="section-subtitle max-w-lg mx-auto">
              Find the right specialist for your healthcare needs
            </p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 md:gap-4">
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
                  <span className="text-xs font-semibold text-[#334155] group-hover:text-[#0F5C34] leading-tight">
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
            <div className="section-eyebrow justify-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Simple Process
            </div>
            <h2 className="section-title">
              How <span className="gradient-text">DoctorWaqt</span> Works
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                icon: Search,
                title: "Search & Filter",
                desc: "Search by doctor name, specialty, or city. Use filters to narrow down by availability.",
                color: "from-emerald-500 to-teal-500",
              },
              {
                step: "02",
                icon: Clock,
                title: "Check Timetable",
                desc: "View real-time schedules. See exactly when your doctor is available — no phone calls needed.",
                color: "from-blue-500 to-indigo-500",
              },
              {
                step: "03",
                icon: Heart,
                title: "Get Care",
                desc: "Visit with confidence. Read verified patient reviews to choose the best doctor for you.",
                color: "from-amber-500 to-orange-500",
              },
            ].map(({ step, icon: Icon, title, desc, color }) => (
              <div key={step} className="card p-7 relative overflow-hidden group hover:border-[#0F5C34]/20 transition-all duration-300">
                <div className="absolute -top-4 -right-4 text-[80px] font-black text-[#F8FAFC] select-none pointer-events-none leading-none">
                  {step}
                </div>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-5 shadow-sm group-hover:shadow-md transition-shadow`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A] mb-2">{title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{desc}</p>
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
        {/* Pattern overlay */}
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
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Are you a healthcare professional?
            </h2>
            <p className="text-white/75 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
              Join DoctorWaqt to manage your schedule, reach more patients, and
              provide better healthcare access across Pakistan.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 bg-white text-[#0F5C34]
                           hover:bg-[#F8FAFC] font-semibold px-8 py-3.5 rounded-xl
                           transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
              >
                Join as a Doctor
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/search"
                className="btn-ghost px-8 py-3.5"
              >
                Find a Doctor Instead
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
