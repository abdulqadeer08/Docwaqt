"use client";

import Link from "next/link";
import {
  Phone, Mail, MapPin, Heart,
  Facebook, Twitter, Instagram,
  Shield, CheckCircle2, Award,
  ArrowUpRight, Stethoscope,
} from "lucide-react";

const FOOTER_LINKS = {
  platform: [
    { href: "/search",                                  label: "Find a Doctor" },
    { href: "/hospitals",                               label: "Hospitals" },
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

const TRUST_BADGES = [
  { icon: Shield,       label: "Verified Platform" },
  { icon: CheckCircle2, label: "PMDC Registered" },
  { icon: Award,        label: "Trusted by Patients" },
];

const SOCIAL_LINKS = [
  { href: "https://facebook.com", icon: Facebook,  label: "Facebook",  color: "hover:bg-blue-600" },
  { href: "https://twitter.com",   icon: Twitter,   label: "Twitter",   color: "hover:bg-sky-500" },
  { href: "https://instagram.com", icon: Instagram, label: "Instagram", color: "hover:bg-pink-600" },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0A1A12] text-gray-300">
      {/* ── CTA Banner ── */}
      <div
        className="border-b border-white/10"
        style={{ background: "linear-gradient(135deg, #0F5C34 0%, #0D9488 100%)" }}
      >
        <div className="container-custom py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-bold text-white text-lg">Need Healthcare Assistance?</p>
            <p className="text-white/70 text-sm mt-0.5">
              Our AI-powered assistant is available 24/7 to answer your questions.
            </p>
          </div>
          <Link
            href="/search"
            className="flex items-center gap-2 bg-white text-[#0F5C34] font-semibold
                       px-6 py-2.5 rounded-xl hover:bg-gray-50 transition-colors flex-shrink-0"
          >
            Find a Doctor
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* ── Main Footer ── */}
      <div className="container-custom py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand Column — spans 2 cols */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-5 w-fit group">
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

            <p className="text-sm text-gray-400 leading-relaxed mb-6 max-w-xs">
              Pakistan&apos;s trusted platform for finding verified doctors and checking
              their real-time schedules. Powered by AI to help you get the right
              care at the right time.
            </p>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-2 mb-6">
              {TRUST_BADGES.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-1.5 text-xs font-medium text-gray-400
                             bg-white/5 border border-white/10 px-3 py-1.5 rounded-full"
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
                className="flex items-center gap-2.5 text-sm text-gray-400 hover:text-[#1A7A48] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#0F5C34] flex-shrink-0" />
                info@doctorwaqt.pk
              </a>
              <a
                href="tel:+92300000000"
                className="flex items-center gap-2.5 text-sm text-gray-400 hover:text-[#1A7A48] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#0F5C34] flex-shrink-0" />
                +92 300 000 0000
              </a>
              <div className="flex items-center gap-2.5 text-sm text-gray-400">
                <MapPin className="w-4 h-4 text-[#0F5C34] flex-shrink-0" />
                Karachi, Pakistan 🇵🇰
              </div>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-5 flex items-center gap-2">
              <span className="w-4 h-0.5 bg-[#0F5C34] rounded-full" />
              Platform
            </h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.platform.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-[#1A7A48] transition-colors
                               flex items-center gap-1 group"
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
            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-5 flex items-center gap-2">
              <span className="w-4 h-0.5 bg-[#0F5C34] rounded-full" />
              Cities
            </h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.cities.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-[#1A7A48] transition-colors
                               flex items-center gap-1 group"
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
            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-5 flex items-center gap-2">
              <span className="w-4 h-0.5 bg-[#0F5C34] rounded-full" />
              Company
            </h3>
            <ul className="space-y-3 mb-8">
              {FOOTER_LINKS.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-[#1A7A48] transition-colors
                               flex items-center gap-1 group"
                  >
                    <span className="w-0 group-hover:w-3 h-0.5 bg-[#0F5C34] rounded-full transition-all duration-200" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Social */}
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-widest mb-3">Follow Us</p>
              <div className="flex gap-2">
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
        <div className="container-custom py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            © {currentYear} DoctorWaqt. All rights reserved.
          </p>
          <p className="text-xs text-gray-500 flex items-center gap-1.5">
            Made with <Heart className="w-3 h-3 text-red-500 fill-red-500 animate-pulse" /> for Pakistan
          </p>
        </div>
      </div>
    </footer>
  );
}
