"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Stethoscope, MapPin, Mail, Phone, Facebook, Twitter, Instagram } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";

const FOOTER_LINKS = {
  platform: [
    { href: "/", label: "Home", labelUr: "ہوم" },
    { href: "/search", label: "Find Doctor", labelUr: "ڈاکٹر تلاش کریں" },
    { href: "/about", label: "About Us", labelUr: "ہمارے بارے میں" },
    { href: "/contact", label: "Contact", labelUr: "رابطہ" },
  ],
  legal: [
    { href: "/terms", label: "Terms of Service", labelUr: "شرائط و ضوابط" },
    { href: "/privacy", label: "Privacy Policy", labelUr: "رازداری کی پالیسی" },
  ],
  cities: ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Peshawar"],
};

export function Footer() {
  const pathname = usePathname();
  const { language } = useAuthStore();
  const isUr = language === "ur";
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <footer className={cn("bg-[#062619] border-t border-white/10 relative z-20 transition-all duration-300", isAdmin && "lg:ml-64")}>
      {/* Main footer content */}
      <div className="container-custom py-12 md:py-16">
        <div className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8", isUr && "text-right")}>
          
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className={cn("flex items-center gap-3 mb-4 group w-fit", isUr && "flex-row-reverse ml-auto")}>
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center group-hover:bg-white/20 transition-all">
                <Stethoscope className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <span className="font-bold text-white text-lg">
                  Doctor<span className="text-emerald-400">Waqt</span>
                </span>
                <p className="text-white/40 text-[10px] font-urdu">سہی ڈاکٹر، سہی وقت</p>
              </div>
            </Link>
            <p className={cn("text-white/50 text-sm leading-relaxed max-w-xs", isUr && "font-urdu text-base ml-auto")}>
              {isUr
                ? "پاکستان کا سب سے بڑا ڈاکٹر شیڈولنگ پلیٹ فارم۔ تصدیق شدہ ڈاکٹرز تلاش کریں اور ان کی دستیابی چیک کریں۔"
                : "Pakistan's largest doctor scheduling platform. Find verified doctors and check their live availability."}
            </p>
            {/* Social icons */}
            <div className={cn("flex items-center gap-3 mt-5", isUr && "flex-row-reverse justify-end")}>
              {[
                { icon: Facebook, label: "Facebook" },
                { icon: Twitter, label: "Twitter" },
                { icon: Instagram, label: "Instagram" },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-emerald-400 hover:bg-white/10 hover:border-emerald-400/30 transition-all duration-300"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className={cn("text-white font-bold text-sm mb-4 uppercase tracking-wider", isUr && "font-urdu text-base")}>
              {isUr ? "پلیٹ فارم" : "Platform"}
            </h3>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.platform.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn("text-white/50 hover:text-emerald-400 text-sm transition-colors duration-200", isUr && "font-urdu text-base")}
                  >
                    {isUr ? link.labelUr : link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Cities */}
          <div>
            <h3 className={cn("text-white font-bold text-sm mb-4 uppercase tracking-wider", isUr && "font-urdu text-base")}>
              {isUr ? "مشہور شہر" : "Popular Cities"}
            </h3>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.cities.map((city) => (
                <li key={city}>
                  <Link
                    href={`/search?city=${city}`}
                    className={cn("text-white/50 hover:text-emerald-400 text-sm transition-colors duration-200 flex items-center gap-1.5", isUr && "flex-row-reverse font-urdu text-base")}
                  >
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Contact */}
          <div>
            <h3 className={cn("text-white font-bold text-sm mb-4 uppercase tracking-wider", isUr && "font-urdu text-base")}>
              {isUr ? "رابطہ اور قانونی" : "Legal & Contact"}
            </h3>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn("text-white/50 hover:text-emerald-400 text-sm transition-colors duration-200", isUr && "font-urdu text-base")}
                  >
                    {isUr ? link.labelUr : link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className={cn("mt-5 space-y-2.5", isUr && "text-right")}>
              <a
                href="mailto:support@doctorwaqt.pk"
                className={cn("flex items-center gap-2 text-white/50 hover:text-emerald-400 text-sm transition-colors", isUr && "flex-row-reverse")}
              >
                <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                support@doctorwaqt.pk
              </a>
              <a
                href="tel:+921234567890"
                className={cn("flex items-center gap-2 text-white/50 hover:text-emerald-400 text-sm transition-colors", isUr && "flex-row-reverse")}
              >
                <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                +92 123 456 7890
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/5">
        <div className={cn("container-custom py-5 flex flex-col sm:flex-row items-center justify-between gap-3", isUr && "flex-row-reverse")}>
          <p className={cn("text-white/30 text-xs", isUr && "font-urdu text-sm")}>
            &copy; {new Date().getFullYear()} DoctorWaqt. {isUr ? "تمام حقوق محفوظ ہیں۔" : "All rights reserved."}
          </p>
          <p className={cn("text-white/30 text-xs flex items-center gap-1", isUr && "font-urdu text-sm")}>
            {isUr ? "🇵🇰 پاکستان میں بنایا گیا" : "Made with ❤️ in Pakistan 🇵🇰"}
          </p>
        </div>
      </div>
    </footer>
  );
}
