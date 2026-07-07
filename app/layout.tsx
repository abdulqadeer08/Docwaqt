import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { AuthProvider } from "@/components/shared/AuthProvider";
import { AIChatbot } from "@/components/public/AIChatbot";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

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
  themeColor: "#0ea5e9",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Preload hint for faster font discovery */}
        <link
          rel="preload"
          as="style"
          href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;700&display=swap"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-background">
        <AuthProvider>
          <Navbar />
          <main className="min-h-[calc(100vh-64px)]">{children}</main>
          <Footer />
          <AIChatbot />
        </AuthProvider>
      </body>
    </html>
  );
}
