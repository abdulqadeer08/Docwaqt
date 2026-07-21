"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { SPECIALTIES, SPECIALTY_ICONS } from "@/types";
import { cn } from "@/lib/utils";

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
  Dentist:             "from-amber-50 to-yellow-100",
  Other:               "from-gray-50 to-gray-100",
};

function TiltCard({ specialty, index }: { specialty: string; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 300, damping: 30 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(px);
    y.set(py);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const colorClass = SPECIALTY_COLORS[specialty] || "from-gray-50 to-gray-100";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: "easeOut" }}
      style={{ perspective: 800 }}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      >
        <Link
          href={`/search?specialty=${encodeURIComponent(specialty)}`}
          className="specialty-card block"
        >
          <div className={cn("specialty-card-icon bg-gradient-to-br", colorClass)}>
            <span>{SPECIALTY_ICONS[specialty as keyof typeof SPECIALTY_ICONS]}</span>
          </div>
          <span className="text-xs font-semibold text-[#334155] group-hover:text-[#0F5C34] leading-tight text-center">
            {specialty}
          </span>
        </Link>
      </motion.div>
    </motion.div>
  );
}

export function SpecialtyGrid({ isUr }: { isUr: boolean }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
      {SPECIALTIES.map((specialty, i) => (
        <TiltCard key={specialty} specialty={specialty} index={i} />
      ))}
    </div>
  );
}
