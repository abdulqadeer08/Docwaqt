"use client";

import Link from "next/link";
import {
  Phone,
  Mail,
  MapPin,
  Heart,
  Facebook,
  Twitter,
  Instagram,
} from "lucide-react";

const FOOTER_LINKS = {
  platform: [
    { href: "/search", label: "Find a Doctor" },
    { href: "/hospitals", label: "Hospitals" },
    { href: "/search?specialty=General Physician", label: "General Physicians" },
    { href: "/search?available_now=true", label: "Available Now" },
  ],
  cities: [
    { href: "/search?city=Karachi", label: "Karachi" },
    { href: "/search?city=Lahore", label: "Lahore" },
    { href: "/search?city=Islamabad", label: "Islamabad" },
    { href: "/search?city=Rawalpindi", label: "Rawalpindi" },
    { href: "/search?city=Peshawar", label: "Peshawar" },
  ],
  company: [
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
  ],
};

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300">
      {/* ── Main Footer ───────────────────────────────────────────────────── */}
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center shadow">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-5 h-5 text-white"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <div>
                <div className="font-bold text-white text-lg">DoctorWaqt</div>
                <div className="font-urdu text-xs text-primary-300">
                  سہی ڈاکٹر، سہی وقت
                </div>
              </div>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Pakistan&apos;s trusted platform for finding doctors and checking
              their schedules. Powered by AI to help you find the right doctor
              at the right time.
            </p>

            {/* Contact Info */}
            <div className="space-y-2">
              <a
                href="mailto:info@doctorwaqt.pk"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-primary-300 transition-colors"
              >
                <Mail className="w-4 h-4 flex-shrink-0" />
                info@doctorwaqt.pk
              </a>
              <a
                href="tel:+92300000000"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-primary-300 transition-colors"
              >
                <Phone className="w-4 h-4 flex-shrink-0" />
                +92 300 000 0000
              </a>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                Karachi, Pakistan
              </div>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              Platform
            </h3>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.platform.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-primary-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Cities Links */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              Cities
            </h3>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.cities.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-primary-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              Company
            </h3>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-primary-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Social Links */}
            <div className="flex gap-3 mt-6">
              <a
                href="#"
                aria-label="Facebook"
                className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:bg-primary transition-all duration-200"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#"
                aria-label="Twitter"
                className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:bg-primary transition-all duration-200"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="#"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:bg-primary transition-all duration-200"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Bar ────────────────────────────────────────────────────── */}
      <div className="border-t border-gray-800">
        <div className="container-custom py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-500">
            &copy; {currentYear} DoctorWaqt. All rights reserved.
          </p>
          <p className="text-xs text-gray-500 flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-red-400 fill-red-400" /> for
            Pakistan
          </p>
        </div>
      </div>
    </footer>
  );
}
