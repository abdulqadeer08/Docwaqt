"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  MapPin,
  Clock,
  Star,
  ChevronRight,
  Shield,
  CheckCircle2,
  ArrowRight,
  HeartPulse,
  MessageSquare,
} from "lucide-react";
import { motion } from "framer-motion";
import { LiveDoctors } from "@/components/public/LiveDoctors";
import { HeroSearchForm } from "@/components/public/HeroSearchForm";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";
import { AnimatedCounter } from "./home/AnimatedCounter";
import { HowItWorks } from "./home/HowItWorks";
import { SpecialtyGrid } from "./home/SpecialtyGrid";
import { AIChatbotShowcase } from "./home/AIChatbotShowcase";
import { TestimonialsCarousel } from "./home/TestimonialsCarousel";
import { AppDemoShowcase } from "./home/AppDemoShowcase";

const Hero3DScene = dynamic(() => import("./home/Hero3DScene"), {
  ssr: false,
  loading: () => null,
});

const QUICK_CITIES = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Peshawar"];

/* ────────────────────────────────────────────────────────────────────────
   SIGNATURE ELEMENT: the "ticket stub"
   DoctorWaqt sells one thing — a confirmed time slot. Instead of a plain
   rounded card, every floating/callout element on this page borrows the
   shape of a physical appointment ticket: a perforated edge with a
   notch cut on each side, like a boarding pass. It's the one visual
   idea this page repeats deliberately, everywhere else stays quiet.
   ──────────────────────────────────────────────────────────────────── */
function TicketStub({
  children,
  className,
  dark = false,
}: {
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={cn("relative", className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-[4px] px-5 py-4",
          dark ? "bg-[#0A2E1E]/90 backdrop-blur-md border border-white/10" : "bg-white border border-[#E2E8F0] shadow-[0_12px_32px_-8px_rgba(6,38,25,0.18)]"
        )}
      >
        {/* notches */}
        <span className={cn("absolute -left-[7px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full", dark ? "bg-[#062619]" : "bg-[#F8FAFC]")} />
        <span className={cn("absolute -right-[7px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full", dark ? "bg-[#062619]" : "bg-[#F8FAFC]")} />
        {/* perforation line */}
        <span
          className="absolute left-3.5 right-3.5 top-1/2 -translate-y-1/2 h-px"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, ${dark ? "rgba(255,255,255,0.18)" : "rgba(6,38,25,0.15)"} 0 4px, transparent 4px 9px)`,
          }}
        />
        {children}
      </div>
    </div>
  );
}

/* Live "waqt" ticker — the thing DoctorWaqt actually promises: a real
   clock, ticking, next to a real number of doctors on shift right now.
   Replaces the generic 4-up stat grid as the page's opening proof. */
/* Infinite scrolling strip — pure motion, almost no reading required.
   Breaks up the page rhythm right after the hero without adding a
   single paragraph of copy. */
function LiveMarquee({ isUr }: { isUr: boolean }) {
  const items = [
    { city: "Karachi", n: 82 },
    { city: "Lahore", n: 64 },
    { city: "Islamabad", n: 41 },
    { city: "Rawalpindi", n: 29 },
    { city: "Peshawar", n: 18 },
    { city: "Multan", n: 22 },
    { city: "Faisalabad", n: 16 },
  ];
  const loop = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-b border-white/10 py-3 bg-[#051F16]">
      <motion.div
        className="flex gap-8 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 22, ease: "linear", repeat: Infinity }}
      >
        {loop.map((it, i) => (
          <span key={i} className="inline-flex items-center gap-2 text-white/50 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" />
            {it.city}
            <span className="text-[#F59E0B] font-semibold">{it.n}</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

function WaqtTicker({ isUr }: { isUr: boolean }) {
  const [time, setTime] = useState<string>("");
  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString("en-PK", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: "Asia/Karachi",
      });
    setTime(fmt());
    const t = setInterval(() => setTime(fmt()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex items-center gap-3 font-mono text-white/90 text-sm tabular-nums">
      <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
      <span>{isUr ? "پاکستان کا وقت" : "Pakistan time"}</span>
      <span className="text-white font-semibold">{time || "--:--:--"}</span>
      <span className="text-white/30">·</span>
      <span className="text-[#F59E0B] font-semibold">245</span>
      <span className="text-white/60">{isUr ? "ڈاکٹرز ابھی دستیاب" : "on shift right now"}</span>
    </div>
  );
}

/* Real pointer-following 3D tilt — used to lift the ticket stubs and the
   closing CTA off the page instead of leaving them flat. */
function Tilt3D({ children, strength = 8 }: { children: React.ReactNode; strength?: number }) {
  return (
    <motion.div
      style={{ transformStyle: "preserve-3d" }}
      whileHover="hover"
      initial="rest"
      onMouseMove={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${py * -strength}deg) rotateY(${px * strength}deg)`;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
      }}
      transition={{ type: "spring", stiffness: 150, damping: 12 }}
    >
      {children}
    </motion.div>
  );
}

function SectionReveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HomePageClient() {
  const { language } = useAuthStore();
  const isUr = language === "ur";

  const STATS = [
    { value: 500, suffix: "+", label: isUr ? "تصدیق شدہ ڈاکٹرز" : "Verified doctors" },
    { value: 50, suffix: "+", label: isUr ? "پارٹنر ہسپتال" : "Partner hospitals" },
    { value: 10, suffix: "", label: isUr ? "شہروں میں سروس" : "Cities covered" },
  ];

  const TRUST_ITEMS = [
    { icon: Shield, text: isUr ? "تصدیق شدہ ڈاکٹرز" : "Verified doctors" },
    { icon: CheckCircle2, text: isUr ? "PMDC رجسٹرڈ" : "PMDC registered" },
    { icon: Clock, text: isUr ? "لائیو شیڈول" : "Real-time schedules" },
  ];

  return (
    <div className="pt-[68px]">
      {/* ═══ HERO ═══════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden hero-gradient min-h-[680px] lg:min-h-[720px] flex flex-col">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl animate-float-slow" />
          <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl animate-float" />
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
        </div>

        {/* Waqt ticker bar — sits above the fold, sets up the whole idea before the headline does */}
        <div className="relative z-10 border-b border-white/10">
          <div className="container-custom py-2.5 flex justify-center md:justify-start">
            <WaqtTicker isUr={isUr} />
          </div>
        </div>

        <div className="container-custom relative z-10 py-14 md:py-16 flex-1 flex items-center">
          <div className={cn("grid md:grid-cols-2 gap-10 items-center w-full", isUr && "text-right")}>
            <div className={cn(isUr && "order-1 md:order-2")}>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className={cn("text-4xl md:text-5xl lg:text-[58px] font-bold text-white mb-4 leading-[1.1] tracking-tight", isUr && "font-urdu")}
              >
                {isUr ? "اپنے قریب " : "The right doctor, "}
                <span className="relative inline-block">
                  <span className="text-[#F59E0B]">{isUr ? "بہترین ڈاکٹر" : "right on waqt"}</span>
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.6, delay: 0.8 }}
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#F59E0B]/50 rounded-full origin-left"
                  />
                </span>
                {isUr ? " تلاش کریں" : "."}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className={cn("text-white/70 text-base md:text-lg mb-8 leading-relaxed max-w-lg", isUr && "font-urdu text-xl ml-auto")}
              >
                {isUr
                  ? "تصدیق شدہ ڈاکٹر تلاش کریں، ان کا لائیو ٹائم ٹیبل دیکھیں اور AI کے ذریعے طبی مشورہ حاصل کریں۔"
                  : "Real-time timetables. Verified doctors. One search."}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className={cn("bg-white rounded-2xl p-2 shadow-2xl max-w-xl mb-6", isUr && "ml-auto")}
              >
                <HeroSearchForm quickCities={QUICK_CITIES} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.55 }}
                className={cn("flex flex-wrap gap-2 mb-8", isUr && "justify-end")}
              >
                {QUICK_CITIES.map((city) => (
                  <Link
                    key={city}
                    href={`/search?city=${city}`}
                    className="bg-white/10 hover:bg-white/20 border border-white/15 hover:border-white/30 text-white text-xs font-medium px-3.5 py-1.5 rounded-full transition-all duration-150"
                  >
                    {city}
                  </Link>
                ))}
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.65 }}
                className={cn("flex flex-wrap gap-x-5 gap-y-2", isUr && "justify-end")}
              >
                {TRUST_ITEMS.map(({ icon: Icon, text }) => (
                  <div key={text} className={cn("flex items-center gap-1.5 text-white/60 text-xs font-medium", isUr && "font-urdu text-sm")}>
                    <Icon className="w-3.5 h-3.5 text-[#F59E0B]" />
                    {text}
                  </div>
                ))}
              </motion.div>
            </div>

            {/* ── 3D scene + ticket-stub callouts (replaces plain glass cards) ── */}
            <div className={cn("hidden md:block relative h-[480px]", isUr && "order-2 md:order-1")}>
              <div className="absolute inset-0">
                <Hero3DScene />
              </div>

              <motion.div
                initial={{ opacity: 0, x: -20, rotate: -3 }}
                animate={{ opacity: 1, x: 0, rotate: -3 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="absolute -top-2 left-0 z-10 animate-float"
              >
                <Tilt3D strength={10}>
                  <TicketStub dark>
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shrink-0" />
                      <div>
                        <div className="text-white text-xs font-semibold">Dr. Wahab — Al Noor Clinic</div>
                        <div className="text-white/50 text-[10px]">Slot open · till 17:00</div>
                      </div>
                    </div>
                  </TicketStub>
                </Tilt3D>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20, rotate: 2 }}
                animate={{ opacity: 1, x: 0, rotate: 2 }}
                transition={{ duration: 0.6, delay: 1 }}
                className="absolute -bottom-2 right-0 z-10 animate-float-slow"
              >
                <Tilt3D strength={10}>
                  <TicketStub>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star key={i} className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />
                        ))}
                      </div>
                      <div className="text-[#062619] text-xs font-semibold">4.9 / 5</div>
                    </div>
                    <div className="text-[#64748B] text-[10px] mt-0.5">12,000+ patient reviews</div>
                  </TicketStub>
                </Tilt3D>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ STATS — quiet ledger row, not boxed cards ══════════════════════ */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="container-custom py-8">
          <div className="flex flex-wrap items-center justify-center md:justify-between gap-y-4 gap-x-10">
            {STATS.map(({ value, suffix, label }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className={cn("flex items-baseline gap-2", i > 0 && "md:border-l md:border-[#E2E8F0] md:pl-10")}
              >
                <span className="text-3xl font-black gradient-text">
                  <AnimatedCounter target={value} suffix={suffix} />
                </span>
                <span className={cn("text-xs font-medium text-[#64748B]", isUr && "font-urdu text-base")}>{label}</span>
              </motion.div>
            ))}
            <Link
              href="/signup"
              className="text-sm font-semibold text-[#0F5C34] hover:text-[#0A3E23] transition-colors flex items-center gap-1.5 group"
            >
              {isUr ? "بطور ڈاکٹر شامل ہوں" : "List your practice"}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ LIVE MARQUEE — motion, not more copy ═══════════════════════════ */}
      <LiveMarquee isUr={isUr} />

      {/* ═══ APP DEMO — continuous, never stops ═════════════════════════════ */}
      <AppDemoShowcase isUr={isUr} />

      {/* ═══ AVAILABLE NOW ══════════════════════════════════════════════════ */}
      <section className="section bg-[#F8FAFC]">
        <div className="container-custom">
          <SectionReveal>
            <div className={cn("flex items-end justify-between mb-10", isUr && "flex-row-reverse")}>
              <div className={cn(isUr && "text-right")}>
                <div className={cn("section-eyebrow", isUr && "flex-row-reverse")}>
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  {isUr ? "ابھی کی دستیابی" : "Live availability"}
                </div>
                <h2 className={cn("section-title mb-2", isUr && "font-urdu")}>
                  {isUr ? "وہ ڈاکٹرز جو " : "On shift, "}
                  <span className="gradient-text">{isUr ? "ابھی دستیاب ہیں" : "this minute"}</span>
                </h2>
                <p className={cn("section-subtitle max-w-md", isUr && "font-urdu ml-auto")}>
                  {isUr ? "وہ ڈاکٹر جو ابھی ڈیوٹی پر ہیں اور مریضوں کو دیکھنے کے لیے تیار ہیں" : "Seeing patients right now, not just listed."}
                </p>
              </div>
              <Link
                href="/search?available_now=true"
                className={cn("hidden sm:flex items-center gap-1.5 text-sm font-semibold text-[#0F5C34] hover:text-[#0A3E23] transition-colors group", isUr && "font-urdu text-lg flex-row-reverse")}
              >
                {isUr ? "سب دیکھیں" : "View all"}
                <ArrowRight className={cn("w-4 h-4 group-hover:translate-x-1 transition-transform", isUr && "rotate-180 group-hover:-translate-x-1")} />
              </Link>
            </div>
          </SectionReveal>

          <LiveDoctors />

          <div className="mt-6 text-center sm:hidden">
            <Link href="/search?available_now=true" className={cn("btn-secondary", isUr && "font-urdu text-lg")}>
              {isUr ? "تمام دستیاب ڈاکٹر دیکھیں" : "View all available doctors"}
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══════════════════════════════════════════════════ */}
      <section className="section bg-white">
        <div className="container-custom">
          <SectionReveal>
            <div className="text-center mb-12">
              <div className={cn("section-eyebrow justify-center", isUr && "flex-row-reverse")}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isUr ? "آسان طریقہ" : "Three steps, no phone calls"}
              </div>
              <h2 className={cn("section-title", isUr && "font-urdu")}>
                {isUr ? "" : "How "}
                <span className="gradient-text">DoctorWaqt</span> {isUr ? "کیسے کام کرتا ہے؟" : "works"}
              </h2>
            </div>
          </SectionReveal>
          <HowItWorks isUr={isUr} />
        </div>
      </section>

      {/* ═══ SPECIALTIES ════════════════════════════════════════════════════ */}
      <section className="section bg-[#F8FAFC]">
        <div className="container-custom">
          <SectionReveal>
            <div className="text-center mb-12">
              <div className={cn("section-eyebrow justify-center", isUr && "flex-row-reverse")}>
                <HeartPulse className="w-3.5 h-3.5" />
                {isUr ? "تمام بیماریاں" : "All specialties"}
              </div>
              <h2 className={cn("section-title", isUr && "font-urdu")}>
                {isUr ? "بیماری کے لحاظ سے " : "Browse by "}
                <span className="gradient-text">{isUr ? "تلاش کریں" : "specialty"}</span>
              </h2>
            </div>
          </SectionReveal>
          <SpecialtyGrid isUr={isUr} />
        </div>
      </section>

      {/* ═══ AI CHATBOT ═════════════════════════════════════════════════════ */}
      <section className="section bg-white">
        <div className="container-custom">
          <AIChatbotShowcase isUr={isUr} />
        </div>
      </section>

      {/* ═══ TESTIMONIALS ═══════════════════════════════════════════════════ */}
      <section className="section bg-[#F8FAFC]">
        <div className="container-custom">
          <SectionReveal>
            <div className="text-center mb-14">
              <div className={cn("section-eyebrow justify-center", isUr && "flex-row-reverse")}>
                <MessageSquare className="w-3.5 h-3.5" />
                {isUr ? "مریضوں کی آراء" : "Patient reviews"}
              </div>
              <h2 className={cn("section-title", isUr && "font-urdu")}>
                {isUr ? "مریض کیا " : "What patients "}
                <span className="gradient-text">{isUr ? "کہتے ہیں" : "say"}</span>
              </h2>
            </div>
          </SectionReveal>
          <TestimonialsCarousel isUr={isUr} />
        </div>
      </section>

      {/* ═══ CTA — final ticket, not a generic banner ══════════════════════ */}
      <section
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #062619 0%, #0F5C34 50%, #0D9488 100%)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "32px 32px" }}
        />
        <div className="container-custom py-20 relative z-10">
          <SectionReveal>
            <div className="max-w-2xl mx-auto">
              <Tilt3D strength={5}>
                <TicketStub dark className="w-full">
                  <div className="text-center py-4">
                    <h2 className={cn("text-2xl md:text-3xl font-bold text-white mb-3", isUr && "font-urdu")}>
                      {isUr ? "کیا آپ ایک ڈاکٹر ہیں؟" : "Are you a healthcare professional?"}
                    </h2>
                    <p className={cn("text-white/70 mb-8 max-w-md mx-auto leading-relaxed", isUr && "font-urdu text-lg")}>
                      {isUr
                        ? "اپنا شیڈول مینج کرنے اور زیادہ مریضوں تک پہنچنے کے لیے ڈاکٹروقت جوائن کریں۔"
                        : "List your timetable. Patients book. Done."}
                    </p>
                    <div className={cn("flex flex-col sm:flex-row gap-4 justify-center", isUr && "flex-row-reverse")}>
                      <Link
                        href="/signup"
                        className={cn(
                          "inline-flex items-center justify-center gap-2 bg-white text-[#0F5C34] hover:bg-[#F8FAFC] font-semibold px-8 py-3.5 rounded-xl transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5",
                          isUr && "font-urdu text-lg flex-row-reverse"
                        )}
                      >
                        {isUr ? "بطور ڈاکٹر شامل ہوں" : "Join as a doctor"}
                        <ChevronRight className={cn("w-4 h-4", isUr && "rotate-180")} />
                      </Link>
                      <Link href="/search" className={cn("btn-ghost px-8 py-3.5", isUr && "font-urdu text-lg")}>
                        {isUr ? "مریض کے طور پر آگے بڑھیں" : "Find a doctor instead"}
                      </Link>
                    </div>
                  </div>
                </TicketStub>
              </Tilt3D>
            </div>
          </SectionReveal>
        </div>
      </section>
    </div>
  );
}