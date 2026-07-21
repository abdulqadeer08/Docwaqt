"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

const TESTIMONIALS = [
  {
    name: "Fatima Zahra",
    city: "Karachi",
    rating: 5,
    text: "DoctorWaqt ne mera bohat time bachaya! Pehle hospital ja kar pata chalta tha doctor available nahi. Ab ghar se hi schedule check karna possible hai.",
  },
  {
    name: "Ahmed Raza",
    city: "Lahore",
    rating: 5,
    text: "AI chatbot ne mujhe sahi specialist suggest kiya — main Neurologist ke paas gaya aur problem solve ho gayi. Amazing app!",
  },
  {
    name: "Dr. Sana Malik",
    city: "Islamabad",
    rating: 5,
    text: "As a doctor, DoctorWaqt helps me manage my schedule and reach patients who actually need my specialty. Very professional platform.",
  },
  {
    name: "Bilal Khan",
    city: "Rawalpindi",
    rating: 4,
    text: "Mere bachay ko raat ko bukhar tha — AI assistant ne ORS aur Panadol suggest kiya aur subah ke liye Pediatrician dhoond diya. Lifesaver!",
  },
  {
    name: "Ayesha Siddiqui",
    city: "Peshawar",
    rating: 5,
    text: "Voice feature se main apni maa ke liye doctor dhoondh leti hoon jo phone type nahi kar saktin. Bahut achi facility hai!",
  },
];

export function TestimonialsCarousel({ isUr }: { isUr: boolean }) {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout>();

  const goNext = () => setCurrent((c) => (c + 1) % TESTIMONIALS.length);
  const goPrev = () => setCurrent((c) => (c - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  useEffect(() => {
    if (isPaused) return;
    intervalRef.current = setInterval(goNext, 5000);
    return () => clearInterval(intervalRef.current);
  }, [isPaused, current]);

  return (
    <div
      className="relative max-w-3xl mx-auto"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Quote icon */}
      <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-gradient-to-br from-[#0F5C34] to-[#0D9488] rounded-2xl flex items-center justify-center shadow-lg z-10">
        <Quote className="w-5 h-5 text-white" />
      </div>

      {/* Card */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-card p-8 pt-12 min-h-[220px] relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="text-center"
          >
            {/* Stars */}
            <div className="flex justify-center gap-1 mb-4">
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-4 h-4",
                    i < TESTIMONIALS[current].rating
                      ? "text-amber-400 fill-amber-400"
                      : "text-gray-200 fill-gray-200"
                  )}
                />
              ))}
            </div>

            {/* Quote */}
            <p className={cn(
              "text-[#334155] text-base md:text-lg leading-relaxed mb-6 max-w-xl mx-auto",
              isUr && "font-urdu text-xl"
            )}>
              "{TESTIMONIALS[current].text}"
            </p>

            {/* Author */}
            <div>
              <div className="font-bold text-[#0F172A] text-sm">
                {TESTIMONIALS[current].name}
              </div>
              <div className="text-xs text-[#64748B]">
                {TESTIMONIALS[current].city}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Nav buttons */}
        <button
          onClick={goPrev}
          className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center hover:bg-white hover:shadow-sm transition-all text-[#64748B] hover:text-[#0F5C34]"
          aria-label="Previous testimonial"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={goNext}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center hover:bg-white hover:shadow-sm transition-all text-[#64748B] hover:text-[#0F5C34]"
          aria-label="Next testimonial"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Dots */}
      <div className="flex justify-center gap-2 mt-5">
        {TESTIMONIALS.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              i === current
                ? "w-6 bg-[#0F5C34]"
                : "w-1.5 bg-[#CBD5E1] hover:bg-[#94A3B8]"
            )}
            aria-label={`Go to testimonial ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
