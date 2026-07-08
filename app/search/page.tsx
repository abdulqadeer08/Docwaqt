import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { MapPin, Search, Star, Clock, Filter, ArrowRight, Stethoscope } from "lucide-react";
import type { Metadata } from "next";
import { SPECIALTIES } from "@/types";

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

  const { data: doctors, error } = await query as any;
  const { data: citiesList } = await supabase.from("cities").select("name_en").order("name_en");

  const hasFilters = q || city || specialty || available_now;

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-16">

      {/* ── Search Header ── */}
      <div className="bg-white border-b border-[#E2E8F0] pt-[68px]">
        <div className="container-custom py-8">
          <h1 className="text-2xl font-bold text-[#0F172A] mb-5">
            {hasFilters ? (
              <>
                {doctors?.length || 0}{" "}
                <span className="gradient-text">
                  {(doctors?.length || 0) === 1 ? "Doctor" : "Doctors"}
                </span>{" "}
                Found
                {q && <span className="text-[#64748B] font-normal text-lg"> for &quot;{q}&quot;</span>}
              </>
            ) : (
              <>Find Your <span className="gradient-text">Perfect Doctor</span></>
            )}
          </h1>

          {/* Search Form */}
          <form action="/search" method="GET">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
              <div className="flex flex-col md:flex-row">

                {/* Doctor search */}
                <div className="flex-1 relative border-b md:border-b-0 md:border-r border-[#E2E8F0]">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
                  <input
                    type="text"
                    name="q"
                    defaultValue={q}
                    placeholder="Doctor name or specialty..."
                    className="w-full pl-12 pr-4 py-4 text-[#0F172A] text-sm focus:outline-none
                               placeholder:text-[#94A3B8] bg-transparent"
                  />
                </div>

                {/* City */}
                <div className="relative border-b md:border-b-0 md:border-r border-[#E2E8F0] md:w-44">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
                  <select
                    name="city"
                    defaultValue={city}
                    className="w-full pl-10 pr-8 py-4 text-[#334155] text-sm bg-transparent
                               focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="">All Cities</option>
                    {citiesList?.map((c) => (
                      <option key={c.name_en} value={c.name_en}>{c.name_en}</option>
                    ))}
                  </select>
                </div>

                {/* Specialty */}
                <div className="relative border-b md:border-b-0 md:border-r border-[#E2E8F0] md:w-52">
                  <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
                  <select
                    name="specialty"
                    defaultValue={specialty}
                    className="w-full pl-10 pr-8 py-4 text-[#334155] text-sm bg-transparent
                               focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="">All Specialties</option>
                    {SPECIALTIES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Submit */}
                <div className="p-2 flex-shrink-0">
                  <button
                    type="submit"
                    className="btn-primary w-full md:w-auto px-7 py-3 h-full rounded-xl"
                  >
                    <Search className="w-4 h-4" />
                    Search
                  </button>
                </div>
              </div>

              {/* Available Now toggle */}
              <div className="px-4 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center gap-3">
                <label className="flex items-center gap-2.5 cursor-pointer group w-fit">
                  <div className="relative">
                    <input
                      type="checkbox"
                      name="available_now"
                      value="true"
                      defaultChecked={available_now}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-[#E2E8F0] peer-checked:bg-[#0F5C34] rounded-full transition-colors
                                    peer-focus:ring-2 peer-focus:ring-[#0F5C34]/25" />
                    <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow
                                    peer-checked:translate-x-4 transition-transform" />
                  </div>
                  <span className="flex items-center gap-1.5 text-sm font-medium text-[#334155]">
                    <Clock className="w-4 h-4 text-emerald-500" />
                    Available Now
                  </span>
                </label>

                {hasFilters && (
                  <Link
                    href="/search"
                    className="ml-auto text-xs text-[#64748B] hover:text-[#0F5C34] font-medium
                               flex items-center gap-1 transition-colors"
                  >
                    Clear filters ×
                  </Link>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* ── Results ── */}
      <div className="container-custom py-8">

        {error ? (
          <div className="card p-10 text-center">
            <p className="text-red-500 font-medium">Error loading doctors. Please try again.</p>
          </div>
        ) : doctors?.length === 0 ? (
          <div className="card p-16 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-[#F1F5F9] rounded-full flex items-center justify-center mb-5">
              <Search className="w-9 h-9 text-[#94A3B8]" />
            </div>
            <h2 className="text-xl font-bold text-[#0F172A] mb-2">No Doctors Found</h2>
            <p className="text-[#64748B] mb-6">
              Try adjusting your search filters or browse all doctors.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link href="/search" className="btn-primary">Browse All Doctors</Link>
              <Link href="/search?available_now=true" className="btn-secondary">
                <Clock className="w-4 h-4" />
                Available Now
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {doctors?.map((doc: any) => {
              const approvedReviews = (doc.reviews as any[])?.filter((r: any) => r.is_approved) || [];
              const avgRating =
                approvedReviews.length > 0
                  ? (approvedReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / approvedReviews.length).toFixed(1)
                  : null;

              return (
                <Link
                  href={`/doctors/${doc.id}`}
                  key={doc.id}
                  className="doctor-card group block"
                >
                  <div className="flex gap-4">
                    {/* Avatar */}
                    <div className="doctor-avatar-ring">
                      <div className="w-[70px] h-[70px] rounded-full overflow-hidden flex-shrink-0
                                      bg-gradient-to-br from-[#0F5C34]/10 to-[#0D9488]/10
                                      flex items-center justify-center border-2 border-white shadow-sm">
                        {doc.photo_url ? (
                          <img
                            src={doc.photo_url}
                            alt={doc.full_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[#0F5C34] text-xl font-bold">
                            {doc.full_name.substring(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="font-bold text-[#0F172A] group-hover:text-[#0F5C34] transition-colors
                                       truncate text-base flex items-center gap-1.5">
                          {doc.full_name}
                          {doc.is_verified && (
                            <svg className="w-4 h-4 text-blue-500 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                            </svg>
                          )}
                        </h3>
                        {avgRating && (
                          <div className="flex items-center gap-1 bg-amber-50 text-amber-700
                                          border border-amber-100 px-2 py-0.5 rounded-full text-xs font-bold flex-shrink-0">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {avgRating}
                          </div>
                        )}
                      </div>

                      <span className="badge badge-primary text-xs mb-2">{doc.specialty}</span>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-[#64748B]">
                          <MapPin className="w-3.5 h-3.5 text-[#94A3B8]" />
                          <span className="truncate">{(doc.city as any)?.name_en}</span>
                        </div>
                        {doc.experience_years && (
                          <div className="flex items-center gap-2 text-xs text-[#64748B]">
                            <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                            <span>{doc.experience_years} Years Experience</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#F1F5F9] flex items-center justify-between">
                    <span className="text-xs text-[#94A3B8] font-medium">
                      {approvedReviews.length}{" "}
                      {approvedReviews.length === 1 ? "Review" : "Reviews"}
                    </span>
                    <span className="text-sm font-semibold text-[#0F5C34] group-hover:gap-2
                                     flex items-center gap-1 transition-all">
                      View Profile
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
