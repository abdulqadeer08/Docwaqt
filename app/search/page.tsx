import { createClient } from "@/lib/supabase/server";
import { SearchPageClient } from "@/components/public/SearchPageClient";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Search Doctors — DoctorWaqt" };

type Props = {
  searchParams: { [key: string]: string | string[] | undefined };
};

export default async function SearchPage({ searchParams }: Props) {
  const supabase = await createClient();

  const q           = typeof searchParams.q         === "string" ? searchParams.q         : "";
  const city        = typeof searchParams.city      === "string" ? searchParams.city      : "";
  const specialty   = typeof searchParams.specialty === "string" ? searchParams.specialty : "";
  const available_now = searchParams.available_now === "true";

  let selectQuery = `
      id,
      full_name,
      specialty,
      photo_url,
      experience_years,
      is_verified,
      city:cities!inner(name_en),
      reviews(rating, is_approved)
  `;

  if (available_now) {
    selectQuery += `, doctor_schedules!inner(is_active, day_of_week, start_time, end_time)`;
  }

  let query = supabase
    .from("doctors")
    .select(selectQuery)
    .eq("is_verified", true);

  if (q)         query = query.ilike("full_name", `%${q}%`);
  if (city)      query = query.eq("city.name_en", city);
  if (specialty) query = query.eq("specialty", specialty);

  if (available_now) {
    const now = new Date();
    const currentDay = now.getDay();
    const currentHour = now.getHours().toString().padStart(2, "0");
    const currentMinute = now.getMinutes().toString().padStart(2, "0");
    const currentTime = `${currentHour}:${currentMinute}:00`;

    query = query
      .eq("doctor_schedules.is_active", true)
      .eq("doctor_schedules.day_of_week", currentDay)
      .lte("doctor_schedules.start_time", currentTime)
      .gte("doctor_schedules.end_time", currentTime);
  }

  const [doctorsResult, citiesResult] = await Promise.all([
    query as any,
    supabase.from("cities").select("name_en").order("name_en").range(0, 999)
  ]);

  const { data: doctors, error } = doctorsResult;
  const { data: citiesList } = citiesResult;

  const hasFilters = !!(q || city || specialty || available_now);

  if (hasFilters) {
    supabase.from("platform_activity").insert([{
      activity_type: "search",
      metadata: { q, city, specialty, available_now }
    }]).then(({ error }) => {
      if (error) console.error("Tracking Error:", error);
    });
  }

  return (
    <SearchPageClient
      doctors={doctors || []}
      error={error}
      citiesList={citiesList || []}
      q={q}
      city={city}
      specialty={specialty}
      available_now={available_now}
      hasFilters={hasFilters}
    />
  );
}
