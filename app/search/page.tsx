import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import { SearchPageForm } from "@/components/public/SearchPageForm";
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
          <SearchPageForm 
            initialQ={q}
            initialCity={city}
            initialSpecialty={specialty}
            initialAvailableNow={available_now}
            hasFilters={hasFilters}
            citiesList={citiesList || []}
          />

          {/* Active Search Chips */}
          {hasFilters && (
            <div className="mt-5 flex flex-wrap gap-2 items-center">
              <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mr-1">Active Filters:</span>
              {q && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-blue-50 text-blue-700 border border-blue-100">
                  <Search className="w-3 h-3" />
                  {q}
                </span>
              )}
              {city && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-purple-50 text-purple-700 border border-purple-100">
                  <MapPin className="w-3 h-3" />
                  {city}
                </span>
              )}
              {specialty && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-indigo-50 text-indigo-700 border border-indigo-100">
                  <Stethoscope className="w-3 h-3" />
                  {specialty}
                </span>
              )}
              {available_now && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-emerald-50 text-emerald-700 border border-emerald-100">
                  <Clock className="w-3 h-3" />
                  Available Now
                </span>
              )}
              <Link
                href="/search"
                className="ml-2 text-xs text-[#64748B] hover:text-red-500 font-medium transition-colors underline underline-offset-2"
              >
                Clear All
              </Link>
            </div>
          )}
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
            <div className="w-32 h-32 mb-6 relative">
              <div className="absolute inset-0 bg-emerald-100 rounded-full opacity-50 blur-xl"></div>
              <div className="w-full h-full bg-white rounded-full border border-gray-100 shadow-sm flex items-center justify-center relative">
                <Search className="w-12 h-12 text-[#94A3B8]" />
                <div className="absolute top-0 right-0 w-8 h-8 bg-white rounded-full border border-gray-100 flex items-center justify-center shadow-sm">
                  <span className="text-[#0F5C34] text-lg font-bold">!</span>
                </div>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-[#0F172A] mb-3">No Doctors Found</h2>
            <p className="text-[#64748B] mb-8 max-w-md">
              We couldn't find any doctors matching your current filters. Try adjusting your search criteria or removing some filters.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/search" className="btn-primary px-6 py-2.5">Browse All Doctors</Link>
              <Link href="/search?available_now=true" className="btn-secondary px-6 py-2.5">
                <Clock className="w-4 h-4 mr-2 inline" />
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
                          <div className="relative w-full h-full">
                            <Image
                              src={doc.photo_url}
                              alt={doc.full_name}
                              fill
                              className="object-cover"
                              sizes="70px"
                            />
                          </div>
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
                          {available_now && (
                            <span className="ml-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                              Available
                            </span>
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
