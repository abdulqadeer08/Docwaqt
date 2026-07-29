import type { Metadata } from "next";
import { HomePageClient } from "@/components/public/HomePageClient";
import { createClient } from "@supabase/supabase-js";

export const metadata: Metadata = {
  title: "DoctorWaqt — Find the Right Doctor",
  description:
    "Pakistan's largest doctor scheduling platform. Find doctors in your city and check their availability.",
};

// Revalidate this page every 60 seconds (Incremental Static Regeneration).
// This guarantees the page loads from the CDN edge cache instantly (0 latency),
// while keeping the "live doctors" data fresh every minute!
export const revalidate = 60;

export default async function HomePage() {
  let initialLiveDoctors: any[] = [];

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (url && key) {
      const supabase = createClient(url, key);
      const now = new Date();
      const currentDay = now.getDay();
      const currentHour = now.getHours().toString().padStart(2, "0");
      const currentMinute = now.getMinutes().toString().padStart(2, "0");
      const currentTime = `${currentHour}:${currentMinute}:00`;

      const { data } = await supabase
        .from("doctor_schedules")
        .select(`
          id,
          start_time,
          end_time,
          clinic_name,
          address,
          doctor:doctors (id, full_name, specialty, photo_url, is_verified, city:cities(name_en))
        `)
        .eq("is_active", true)
        .eq("day_of_week", currentDay)
        .lte("start_time", currentTime)
        .gte("end_time", currentTime)
        .limit(9);

      if (data) {
        initialLiveDoctors = data.filter((s: any) => s.doctor);
      }
    }
  } catch (error) {
    console.error("Supabase fetch failed:", error);
  }

  return <HomePageClient initialLiveDoctors={initialLiveDoctors} />;
}
