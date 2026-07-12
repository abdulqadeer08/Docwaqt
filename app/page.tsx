import type { Metadata } from "next";
import { HomePageClient } from "@/components/public/HomePageClient";

export const metadata: Metadata = {
  title: "DoctorWaqt — Find the Right Doctor",
  description:
    "Pakistan's largest doctor scheduling platform. Find doctors in your city and check their availability.",
};

export default function HomePage() {
  return <HomePageClient />;
}
