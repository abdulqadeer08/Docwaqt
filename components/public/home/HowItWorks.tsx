"use client";

import { Search, Clock, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    step_en: "01",
    step_ur: "۰۱",
    icon: Search,
    title_en: "Search & Filter",
    title_ur: "ڈاکٹر تلاش کریں",
    desc_en: "Search by doctor name, specialty, or city. Use filters to narrow down by availability.",
    desc_ur: "ڈاکٹر کے نام، بیماری یا شہر سے تلاش کریں۔",
    gradient: "from-emerald-500 to-teal-500",
    glow: "rgba(16, 185, 129, 0.15)",
  },
  {
    step_en: "02",
    step_ur: "۰۲",
    icon: Clock,
    title_en: "Check Timetable",
    title_ur: "ٹائم ٹیبل دیکھیں",
    desc_en: "View real-time schedules. See exactly when your doctor is available — no phone calls needed.",
    desc_ur: "لائیو شیڈول دیکھیں۔ کال کیے بغیر جانیں کہ ڈاکٹر کب دستیاب ہے۔",
    gradient: "from-blue-500 to-indigo-500",
    glow: "rgba(59, 130, 246, 0.15)",
  },
  {
    step_en: "03",
    step_ur: "۰۳",
    icon: Heart,
    title_en: "Get Care",
    title_ur: "علاج کروائیں",
    desc_en: "Visit with confidence. Read verified patient reviews to choose the best doctor for you.",
    desc_ur: "مریضوں کی آراء پڑھیں اور اپنے لیے بہترین ڈاکٹر کا انتخاب کریں۔",
    gradient: "from-amber-500 to-orange-500",
    glow: "rgba(245, 158, 11, 0.15)",
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.15,
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  }),
};

export function HowItWorks({ isUr }: { isUr: boolean }) {
  return (
    <div className={cn("grid md:grid-cols-3 gap-6 relative", isUr && "direction-rtl")}>
      {/* Connector line (desktop only) */}
      <div className="hidden md:block absolute top-[4.5rem] left-[16.7%] right-[16.7%] h-[2px] z-0">
        <div className="w-full h-full bg-gradient-to-r from-emerald-300 via-blue-300 to-amber-300 opacity-40 rounded-full" />
        <motion.div
          className="absolute inset-0 h-full bg-gradient-to-r from-emerald-500 via-blue-500 to-amber-500 rounded-full origin-left"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
        />
      </div>

      {STEPS.map(({ step_en, step_ur, icon: Icon, title_en, title_ur, desc_en, desc_ur, gradient, glow }, i) => (
        <motion.div
          key={step_en}
          custom={i}
          variants={cardVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          whileHover={{ y: -6, boxShadow: `0 20px 40px -12px ${glow}` }}
          className={cn(
            "card p-7 relative overflow-hidden group hover:border-[#0F5C34]/20 transition-all duration-300 z-10",
            isUr && "text-right"
          )}
        >
          {/* Background step number */}
          <div className={cn(
            "absolute -top-4 text-[80px] font-black text-[#F1F5F9] select-none pointer-events-none leading-none",
            isUr ? "-left-4" : "-right-4"
          )}>
            {isUr ? step_ur : step_en}
          </div>

          {/* Icon */}
          <motion.div
            whileHover={{ rotate: -8, scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className={cn(
              "w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center mb-5 shadow-sm relative z-10",
              gradient,
              isUr && "ml-auto"
            )}
          >
            <Icon className="w-6 h-6 text-white" />
          </motion.div>

          <h3 className={cn("text-lg font-bold text-[#0F172A] mb-2", isUr && "font-urdu text-xl")}>
            {isUr ? title_ur : title_en}
          </h3>
          <p className={cn("text-sm text-[#64748B] leading-relaxed", isUr && "font-urdu text-base")}>
            {isUr ? desc_ur : desc_en}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
