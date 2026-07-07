import type { Metadata } from "next";
import Link from "next/link";
import { Search, MapPin, Clock, Star, ChevronRight } from "lucide-react";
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
  { value: "500+", label: "Doctors" },
  { value: "50+", label: "Hospitals" },
  { value: "10", label: "Cities" },
  { value: "24/7", label: "AI Assistant" },
];

export default function HomePage() {
  return (
    <div className="pt-16">
      {/* ── Hero Section ────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden hero-gradient min-h-[580px] flex items-center">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-white/5 rounded-full blur-3xl float-slow" />
          <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-white/5 rounded-full blur-3xl float-medium" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-light/10 rounded-full blur-3xl" />
        </div>

        <div className="container-custom relative z-10 py-16">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6 text-white/90 text-sm">
              <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
              Pakistan&apos;s #1 Doctor Timetable Platform
            </div>

            {/* Heading */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3 leading-tight animate-fade-in-up">
              Find the Best{" "}
              <span className="text-accent">Doctors</span> Near You
            </h1>
            <p className="text-lg md:text-xl font-urdu text-white/80 mb-2 animate-fade-in-up-delay-1">
              سہی ڈاکٹر، سہی وقت
            </p>
            <p className="text-white/70 text-base md:text-lg mb-10 max-w-xl mx-auto animate-fade-in-up-delay-2">
              Find verified doctors, check their timetables, and get AI-powered
              healthcare guidance — all in one place.
            </p>

            {/* Search Box */}
            <div className="bg-white rounded-2xl p-2 shadow-2xl max-w-2xl mx-auto mb-6 animate-fade-in-up-delay-3">
              <form
                action="/search"
                method="GET"
                className="flex flex-col sm:flex-row gap-2"
              >
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    name="q"
                    placeholder="Doctor name, specialty, or hospital..."
                    className="w-full pl-10 pr-4 py-3 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <select
                    name="city"
                    className="pl-10 pr-8 py-3 text-gray-700 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none cursor-pointer min-w-[160px]"
                  >
                    <option value="">All Cities</option>
                    {QUICK_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-light text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200 hover:shadow-lg active:scale-95 whitespace-nowrap"
                >
                  Search
                </button>
              </form>
            </div>

            {/* Quick City Chips */}
            <div className="flex flex-wrap gap-2 justify-center">
              <span className="text-white/60 text-sm flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Quick:
              </span>
              {QUICK_CITIES.map((city) => (
                <Link
                  key={city}
                  href={`/search?city=${city}`}
                  className="bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm px-3 py-1 rounded-full transition-all duration-150"
                >
                  {city}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ───────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100 py-12">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat) => (
              <div key={stat.label} className="stat-card text-center">
                <div className="text-3xl md:text-4xl font-black gradient-text mb-2">
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Available Now Section (placeholder) ─────────────────────────── */}
      <section className="section bg-background">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-green-600">
                  Live
                </span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Available Now
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                Doctors currently on shift
              </p>
            </div>
            <Link
              href="/search?available_now=true"
              className="flex items-center gap-1 text-sm text-primary font-medium hover:underline"
            >
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Placeholder message — will be replaced with real data in Phase 3 */}
          <LiveDoctors />
        </div>
      </section>

      {/* ── Browse by Specialty ──────────────────────────────────────────── */}
      <section className="section bg-white">
        <div className="container-custom">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Browse by Specialty
            </h2>
            <p className="text-gray-500">
              Find the right specialist for your needs
            </p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4 md:gap-6">
            {SPECIALTIES.map((specialty) => (
              <Link
                key={specialty}
                href={`/search?specialty=${encodeURIComponent(specialty)}`}
                className="specialty-card group"
              >
                <span className="text-3xl group-hover:scale-110 transition-transform duration-300 drop-shadow-sm">
                  {SPECIALTY_ICONS[specialty]}
                </span>
                <span className="text-xs font-semibold text-gray-700 group-hover:text-primary leading-tight mt-1 relative z-10">
                  {specialty}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ─────────────────────────────────────────────────── */}
      <section className="section bg-gradient-hero">
        <div className="container-custom text-center">
          <div className="max-w-2xl mx-auto">
            <Star className="w-10 h-10 text-accent mx-auto mb-4" />
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Are you a healthcare professional?
            </h2>
            <p className="text-white/80 mb-8">
              Join DoctorWaqt to manage your schedule, reach more patients, and
              provide better healthcare access across Pakistan.
            </p>
            <Link href="/login" className="bg-white text-primary hover:bg-gray-50 font-semibold px-8 py-3 rounded-xl transition-all duration-200 hover:shadow-lg inline-flex items-center gap-2">
              Get Started
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
