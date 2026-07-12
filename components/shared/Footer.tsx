"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Phone, Mail, MapPin, Heart,
  Facebook, Twitter, Instagram,
  Shield, CheckCircle2, Award,
  ArrowUpRight, Stethoscope,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";

const FOOTER_LINKS_EN = {
  platform: [
    { href: "/search",                                  label: "Find a Doctor" },
    { href: "/search?specialty=General Physician",      label: "General Physicians" },
    { href: "/search?available_now=true",               label: "Available Now" },
  ],
  cities: [
    { href: "/search?city=Karachi",    label: "Karachi" },
    { href: "/search?city=Lahore",     label: "Lahore" },
    { href: "/search?city=Islamabad",  label: "Islamabad" },
    { href: "/search?city=Rawalpindi", label: "Rawalpindi" },
    { href: "/search?city=Peshawar",   label: "Peshawar" },
  ],
  company: [
    { href: "/about",   label: "About Us" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms",   label: "Terms of Service" },
  ],
};

const FOOTER_LINKS_UR = {
  platform: [
    { href: "/search",                                  label: "ڈاکٹر تلاش کریں" },
    { href: "/search?specialty=General Physician",      label: "جنرل فزیشنز" },
    { href: "/search?available_now=true",               label: "ابھی دستیاب" },
  ],
  cities: [
    { href: "/search?city=Karachi",    label: "کراچی" },
    { href: "/search?city=Lahore",     label: "لاہور" },
    { href: "/search?city=Islamabad",  label: "اسلام آباد" },
    { href: "/search?city=Rawalpindi", label: "راولپنڈی" },
    { href: "/search?city=Peshawar",   label: "پشاور" },
  ],
  company: [
    { href: "/about",   label: "ہمارے بارے میں" },
    { href: "/contact", label: "رابطہ کریں" },
    { href: "/privacy", label: "پرائیویسی پالیسی" },
    { href: "/terms",   label: "شرائط و ضوابط" },
  ],
};

const SOCIAL_LINKS = [
  { href: "https://facebook.com", icon: Facebook,  label: "Facebook",  color: "hover:bg-blue-600" },
  { href: "https://twitter.com",   icon: Twitter,   label: "Twitter",   color: "hover:bg-sky-500" },
  { href: "https://instagram.com", icon: Instagram, label: "Instagram", color: "hover:bg-pink-600" },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const pathname = usePathname();
  const { language } = useAuthStore();
  const isUr = language === "ur";

  const FOOTER_LINKS = isUr ? FOOTER_LINKS_UR : FOOTER_LINKS_EN;
  
  const TRUST_BADGES = [
    { icon: Shield,       label: isUr ? "تصدیق شدہ پلیٹ فارم" : "Verified Platform" },
    { icon: CheckCircle2, label: isUr ? "PMDC رجسٹرڈ" : "PMDC Registered" },
    { icon: Award,        label: isUr ? "مریضوں کا اعتماد" : "Trusted by Patients" },
  ];

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="bg-[#0A1A12] text-gray-300">
      {/* ── CTA Banner ── */}
      <div
        className="border-b border-white/10"
        style={{ background: "linear-gradient(135deg, #0F5C34 0%, #0D9488 100%)" }}
      >
        <div className={cn("container-custom py-8 flex flex-col sm:flex-row items-center justify-between gap-4", isUr && "flex-row-reverse text-right")}>
          <div>
            <p className={cn("font-bold text-white text-lg", isUr && "font-urdu text-2xl")}>
              {isUr ? "کیا آپ کو طبی رہنمائی کی ضرورت ہے؟" : "Need Healthcare Assistance?"}
            </p>
            <p className={cn("text-white/70 text-sm mt-0.5", isUr && "font-urdu text-base")}>
              {isUr 
                ? "ہمارا AI اسسٹنٹ آپ کے سوالات کا جواب دینے کے لیے 24/7 دستیاب ہے۔" 
                : "Our AI-powered assistant is available 24/7 to answer your questions."}
            </p>
          </div>
          <Link
            href="/search"
            className={cn("flex items-center gap-2 bg-white text-[#0F5C34] font-semibold px-6 py-2.5 rounded-xl hover:bg-gray-50 transition-colors flex-shrink-0", isUr && "flex-row-reverse font-urdu text-lg")}
          >
            {isUr ? "ڈاکٹر تلاش کریں" : "Find a Doctor"}
            <ArrowUpRight className={cn("w-4 h-4", isUr && "rotate-[-90deg]")} />
          </Link>
        </div>
      </div>

      {/* ── Main Footer ── */}
      <div className="container-custom py-14">
        <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10", isUr && "direction-rtl text-right")}>

          {/* Brand Column — spans 2 cols */}
          <div className="lg:col-span-2">
            <Link href="/" className={cn("flex items-center gap-3 mb-5 w-fit group", isUr && "ml-auto flex-row-reverse")}>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shadow
                           group-hover:shadow-md transition-shadow"
                style={{ background: "linear-gradient(135deg, #0F5C34, #1A7A48)" }}
              >
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-bold text-white text-lg leading-none">DoctorWaqt</div>
                <div className="font-urdu text-[#0F5C34] text-[10px] leading-none mt-0.5">سہی ڈاکٹر، سہی وقت</div>
              </div>
            </Link>

            <p className={cn("text-sm text-gray-400 leading-relaxed mb-6 max-w-xs", isUr && "font-urdu text-base ml-auto")}>
              {isUr 
                ? "پاکستان کا سب سے قابلِ اعتماد پلیٹ فارم جہاں آپ تصدیق شدہ ڈاکٹر تلاش کر سکتے ہیں اور ان کا لائیو شیڈول دیکھ سکتے ہیں۔ AI کی مدد سے بہترین علاج حاصل کریں۔"
                : "Pakistan's trusted platform for finding verified doctors and checking their real-time schedules. Powered by AI to help you get the right care at the right time."}
            </p>

            {/* Trust Badges */}
            <div className={cn("flex flex-wrap gap-2 mb-6", isUr && "justify-end")}>
              {TRUST_BADGES.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className={cn("flex items-center gap-1.5 text-xs font-medium text-gray-400 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full", isUr && "flex-row-reverse font-urdu text-sm")}
                >
                  <Icon className="w-3 h-3 text-[#0F5C34]" />
                  {label}
                </div>
              ))}
            </div>

            {/* Contact Info */}
            <div className="space-y-2.5">
              <a
                href="mailto:info@doctorwaqt.pk"
                className={cn("flex items-center gap-2.5 text-sm text-gray-400 hover:text-[#1A7A48] transition-colors", isUr && "flex-row-reverse")}
              >
                <Mail className="w-4 h-4 text-[#0F5C34] flex-shrink-0" />
                <span className="direction-ltr">info@doctorwaqt.pk</span>
              </a>
              <a
                href="tel:+92300000000"
                className={cn("flex items-center gap-2.5 text-sm text-gray-400 hover:text-[#1A7A48] transition-colors", isUr && "flex-row-reverse")}
              >
                <Phone className="w-4 h-4 text-[#0F5C34] flex-shrink-0" />
                <span className="direction-ltr">+92 300 000 0000</span>
              </a>
              <div className={cn("flex items-center gap-2.5 text-sm text-gray-400", isUr && "flex-row-reverse")}>
                <MapPin className="w-4 h-4 text-[#0F5C34] flex-shrink-0" />
                {isUr ? "کراچی، پاکستان 🇵🇰" : "Karachi, Pakistan 🇵🇰"}
              </div>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className={cn("text-xs font-bold text-white uppercase tracking-widest mb-5 flex items-center gap-2", isUr && "font-urdu text-base flex-row-reverse")}>
              <span className="w-4 h-0.5 bg-[#0F5C34] rounded-full" />
              {isUr ? "پلیٹ فارم" : "Platform"}
            </h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.platform.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn("text-sm text-gray-400 hover:text-[#1A7A48] transition-colors flex items-center gap-1 group", isUr && "font-urdu text-base flex-row-reverse")}
                  >
                    <span className="w-0 group-hover:w-3 h-0.5 bg-[#0F5C34] rounded-full transition-all duration-200" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Cities Links */}
          <div>
            <h3 className={cn("text-xs font-bold text-white uppercase tracking-widest mb-5 flex items-center gap-2", isUr && "font-urdu text-base flex-row-reverse")}>
              <span className="w-4 h-0.5 bg-[#0F5C34] rounded-full" />
              {isUr ? "شہر" : "Cities"}
            </h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.cities.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn("text-sm text-gray-400 hover:text-[#1A7A48] transition-colors flex items-center gap-1 group", isUr && "font-urdu text-base flex-row-reverse")}
                  >
                    <span className="w-0 group-hover:w-3 h-0.5 bg-[#0F5C34] rounded-full transition-all duration-200" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className={cn("text-xs font-bold text-white uppercase tracking-widest mb-5 flex items-center gap-2", isUr && "font-urdu text-base flex-row-reverse")}>
              <span className="w-4 h-0.5 bg-[#0F5C34] rounded-full" />
              {isUr ? "کمپنی" : "Company"}
            </h3>
            <ul className="space-y-3 mb-8">
              {FOOTER_LINKS.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn("text-sm text-gray-400 hover:text-[#1A7A48] transition-colors flex items-center gap-1 group", isUr && "font-urdu text-base flex-row-reverse")}
                  >
                    <span className="w-0 group-hover:w-3 h-0.5 bg-[#0F5C34] rounded-full transition-all duration-200" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Social */}
            <div>
              <p className={cn("text-xs font-bold text-white uppercase tracking-widest mb-3", isUr && "font-urdu text-sm")}>
                {isUr ? "ہمیں فالو کریں" : "Follow Us"}
              </p>
              <div className={cn("flex gap-2", isUr && "flex-row-reverse")}>
                {SOCIAL_LINKS.map(({ href, icon: Icon, label, color }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className={`w-9 h-9 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center
                               text-gray-400 hover:text-white ${color} transition-all duration-200 hover:border-transparent`}
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Bar ── */}
      <div className="border-t border-white/8">
        <div className={cn("container-custom py-5 flex flex-col sm:flex-row items-center justify-between gap-3", isUr && "flex-row-reverse")}>
          <p className={cn("text-xs text-gray-500", isUr && "font-urdu text-sm")}>
            © {currentYear} {isUr ? "ڈاکٹروقت۔ جملہ حقوق محفوظ ہیں۔" : "DoctorWaqt. All rights reserved."}
          </p>
          <p className={cn("text-xs text-gray-500 flex items-center gap-1.5", isUr && "font-urdu text-sm flex-row-reverse")}>
            {isUr ? "پاکستان کے لیے" : "Made with"} <Heart className="w-3 h-3 text-red-500 fill-red-500 animate-pulse" /> {isUr ? "سے بنایا گیا" : "for Pakistan"}
          </p>
        </div>
      </div>
    </footer>
  );
}
