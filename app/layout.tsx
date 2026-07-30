import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const notoUrdu = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  variable: "--font-noto-urdu",
  display: "swap",
});
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { AuthProvider } from "@/components/shared/AuthProvider";
import { Toaster } from "sonner";
import dynamic from "next/dynamic";
import NextTopLoader from 'nextjs-toploader';

// Dynamically import the heavy chatbot component so it doesn't block initial page load
const AIChatbot = dynamic(() => import("@/components/public/AIChatbot").then(mod => mod.AIChatbot), { ssr: false });

export const metadata: Metadata = {
  title: {
    default: "DoctorWaqt — Find the Right Doctor",
    template: "%s | DoctorWaqt",
  },
  description:
    "Pakistan's largest doctor scheduling platform. Find doctors in your city, check their availability, and get AI-powered healthcare guidance.",
  keywords: [
    "doctor",
    "Pakistan",
    "timetable",
    "schedule",
    "hospital",
    "karachi",
    "lahore",
    "islamabad",
    "DoctorWaqt",
  ],
  authors: [{ name: "DoctorWaqt" }],
  creator: "DoctorWaqt",
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: "DoctorWaqt",
    title: "DoctorWaqt — Sahi Doctor, Sahi Waqt",
    description:
      "Find doctors, check schedules, and get AI-powered healthcare guidance in Pakistan.",
  },
  twitter: {
    card: "summary_large_image",
    title: "DoctorWaqt — Find the Right Doctor",
    description: "Find the right doctor at the right time.",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0F5C34",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

import { ThemeProvider } from "@/components/shared/ThemeProvider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${notoUrdu.variable}`}>
      <head>
        <link rel="preconnect" href={process.env.NEXT_PUBLIC_SUPABASE_URL} crossOrigin="anonymous" />
      </head>
      <body className="antialiased bg-[#F8FAFC] dark:bg-[#07111E] text-[#0F172A] dark:text-[#F8FAFC] font-sans transition-colors duration-300">
        <NextTopLoader color="#10b981" showSpinner={false} height={3} shadow="0 0 10px #10b981,0 0 5px #10b981" />
        <ThemeProvider>
          <AuthProvider>
            <Navbar />
            <main className="min-h-[calc(100vh-64px)]">{children}</main>
            <Footer />
            <AIChatbot />
            <Toaster richColors position="bottom-right" />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
