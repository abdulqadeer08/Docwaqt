"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const CHAT_MESSAGES = [
  { role: "user", text: "Mujhe sir mein dard hai aur bukhar bhi hai", delay: 0 },
  { role: "assistant", text: "Ye symptoms viral infection ya migraine ki taraf ishara karte hain. Aapko General Physician ya Neurologist se milna chahiye. Kya main Karachi mein available doctors dhoondun? 🏥", delay: 1.5 },
  { role: "user", text: "Haan, Karachi mein dhundo", delay: 4 },
  { role: "assistant", text: "Dr. Ahmed Khan — General Physician\n📍 Aga Khan Hospital, Karachi\n🕐 Available till 5:00 PM\n⭐ 4.8 rating", delay: 5.5 },
];

function TypingIndicator() {
  return (
    <div className="flex gap-1 items-center px-4 py-3">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 bg-[#94A3B8] rounded-full"
          animate={{ y: [0, -4, 0] }}
          transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

export function AIChatbotShowcase({ isUr }: { isUr: boolean }) {
  const [visibleMessages, setVisibleMessages] = useState<number>(0);
  const [isTyping, setIsTyping] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    if (!hasStarted) return;
    if (visibleMessages >= CHAT_MESSAGES.length) return;

    const nextMsg = CHAT_MESSAGES[visibleMessages];
    const delay = visibleMessages === 0 ? 500 : (nextMsg.delay - CHAT_MESSAGES[Math.max(0, visibleMessages - 1)].delay) * 1000;

    if (nextMsg.role === "assistant") {
      setIsTyping(true);
      const typingTimer = setTimeout(() => {
        setIsTyping(false);
        setVisibleMessages((v) => v + 1);
      }, delay + 800);
      return () => clearTimeout(typingTimer);
    } else {
      const timer = setTimeout(() => {
        setVisibleMessages((v) => v + 1);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [visibleMessages, hasStarted]);

  return (
    <div className={cn("grid md:grid-cols-2 gap-10 lg:gap-16 items-center", isUr && "direction-rtl")}>
      {/* Left: Copy */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className={cn(isUr && "text-right")}
      >
        <div className={cn("section-eyebrow", isUr && "flex-row-reverse")}>
          <Sparkles className="w-3.5 h-3.5" />
          {isUr ? "AI اسسٹنٹ" : "AI Assistant"}
        </div>
        <h2 className={cn("section-title", isUr && "font-urdu")}>
          {isUr ? "AI سے فوری " : "Get Instant "}
          <span className="gradient-text">{isUr ? "طبی مشورہ" : "Health Guidance"}</span>
        </h2>
        <p className={cn("section-subtitle max-w-md mb-6", isUr && "font-urdu ml-auto")}>
          {isUr
            ? "ہمارا بائیلنگول AI اسسٹنٹ آپ کی علامات کا جائزہ لیتا ہے اور آپ کو صحیح ڈاکٹر تک رہنمائی کرتا ہے۔"
            : "Our bilingual AI assistant analyzes your symptoms in Roman Urdu or English, recommends the right specialist, and finds available doctors near you — instantly."}
        </p>

        <div className="flex flex-wrap gap-3">
          {["Roman Urdu", "English", "Voice Input", "Report Upload"].map((feature) => (
            <span
              key={feature}
              className="badge-primary text-xs"
            >
              {feature}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Right: Chat Mockup */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.2 }}
        onViewportEnter={() => setHasStarted(true)}
        className="relative"
      >
        {/* Phone frame */}
        <div className="bg-white rounded-3xl shadow-elevated border border-[#E2E8F0] overflow-hidden max-w-sm mx-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0F5C34] to-[#1A7A48] px-5 py-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <div className="text-white text-sm font-bold">DoctorWaqt AI</div>
              <div className="text-emerald-100/70 text-[11px]">Always online</div>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-emerald-200 text-[10px]">Active</span>
            </div>
          </div>

          {/* Messages area */}
          <div className="p-4 space-y-3 min-h-[280px] bg-[#F8FAFC]">
            <AnimatePresence mode="popLayout">
              {CHAT_MESSAGES.slice(0, visibleMessages).map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 15, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm",
                      msg.role === "user"
                        ? "bg-[#DCF8C6] text-[#111B21] rounded-tr-none"
                        : "bg-white text-[#111B21] border border-[#E2E8F0] rounded-tl-none"
                    )}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-white border border-[#E2E8F0] rounded-2xl rounded-tl-none shadow-sm">
                  <TypingIndicator />
                </div>
              </motion.div>
            )}
          </div>

          {/* Input bar */}
          <div className="px-4 py-3 border-t border-[#E2E8F0] bg-white">
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-[#F1F5F9] rounded-xl px-4 py-2.5 text-sm text-[#94A3B8]">
                Message likhein...
              </div>
              <div className="w-9 h-9 bg-[#0F5C34] rounded-xl flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Decorative glow */}
        <div className="absolute -inset-4 bg-gradient-to-br from-primary/5 via-teal/5 to-accent/5 rounded-[2rem] -z-10 blur-xl" />
      </motion.div>
    </div>
  );
}
