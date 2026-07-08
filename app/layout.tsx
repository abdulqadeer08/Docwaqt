import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { AuthProvider } from "@/components/shared/AuthProvider";
import { AIChatbot } from "@/components/public/AIChatbot";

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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=Noto+Nastaliq+Urdu:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#F8FAFC]">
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
