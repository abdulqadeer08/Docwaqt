import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { MapPin, Search, Star, Clock } from "lucide-react";
import type { Metadata } from "next";
import { SPECIALTIES } from "@/types";

export const metadata: Metadata = { title: "Search Doctors — DoctorWaqt" };

// Next.js Search Params type
type Props = {
  searchParams: { [key: string]: string | string[] | undefined };
};

export default async function SearchPage({ searchParams }: Props) {
  const supabase = await createClient();

  const q = typeof searchParams.q === "string" ? searchParams.q : "";
  const city = typeof searchParams.city === "string" ? searchParams.city : "";
  const specialty = typeof searchParams.specialty === "string" ? searchParams.specialty : "";
  const available_now = searchParams.available_now === "true";
  
  // Base query: only verified doctors for public search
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

  if (q) {
    query = query.ilike("full_name", `%${q}%`);
  }
  
  if (city) {
    query = query.eq("city.name_en", city);
  }

  if (specialty) {
    query = query.eq("specialty", specialty);
  }

  if (available_now) {
    const now = new Date();
    // Assuming server time matches local DB time or at least works for testing
    // Note: getDay() returns 0 for Sunday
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

  // We need to fetch cities for the filter dropdown
  const { data: citiesList } = await supabase.from("cities").select("name_en").order("name_en");

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      {/* Search Header */}
      <div className="bg-primary/5 border-b border-primary/10 pt-24 pb-8">
        <div className="container-custom">
          <form action="/search" method="GET" className="bg-white rounded-2xl p-2 shadow-sm max-w-4xl mx-auto flex flex-col gap-2 border border-gray-200">
            <div className="flex flex-col md:flex-row gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text" name="q" defaultValue={q}
                  placeholder="Doctor ka naam..."
                  className="w-full pl-10 pr-4 py-3 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
                />
              </div>
              <div className="w-px bg-gray-200 hidden md:block"></div>
              <div className="relative md:w-48 flex-shrink-0">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select name="city" defaultValue={city} className="w-full pl-10 pr-8 py-3 text-gray-700 bg-transparent text-sm focus:outline-none appearance-none cursor-pointer">
                  <option value="">All Cities</option>
                  {citiesList?.map((c) => (
                    <option key={c.name_en} value={c.name_en}>{c.name_en}</option>
                  ))}
                </select>
              </div>
              <div className="w-px bg-gray-200 hidden md:block"></div>
              <div className="relative md:w-56 flex-shrink-0">
                <select name="specialty" defaultValue={specialty} className="w-full pl-4 pr-8 py-3 text-gray-700 bg-transparent text-sm focus:outline-none appearance-none cursor-pointer">
                  <option value="">All Specialties</option>
                  {SPECIALTIES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="bg-primary hover:bg-primary-light text-white font-semibold px-6 py-3 rounded-xl transition-colors">
                Search
              </button>
            </div>
            
            {/* Additional Filters */}
            <div className="flex items-center px-2 py-1">
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer hover:text-primary transition-colors w-fit">
                <input 
                  type="checkbox" 
                  name="available_now" 
                  value="true" 
                  defaultChecked={available_now}
                  className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary" 
                />
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-emerald-500" /> Available Now
                </span>
              </label>
            </div>
          </form>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">
            {doctors?.length || 0} Doctors Found
          </h1>
        </div>

        {error ? (
          <div className="card p-8 text-center text-red-500">Error: {error.message}</div>
        ) : doctors?.length === 0 ? (
          <div className="card p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-1">Koi Doctor Nahi Mila</h2>
            <p className="text-gray-500">Apni search badal kar dubara try karein.</p>
            <Link href="/search" className="mt-4 text-primary font-medium hover:underline">
              Clear Filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors?.map((doc: any) => {
              // Calculate rating
              const approvedReviews = (doc.reviews as any[])?.filter((r: any) => r.is_approved) || [];
              const avgRating = approvedReviews.length > 0
                ? (approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length).toFixed(1)
                : "New";

              return (
                <Link href={`/doctors/${doc.id}`} key={doc.id} className="card p-5 bg-white hover:border-primary/40 hover:shadow-lg transition-all group">
                  <div className="flex gap-4">
                    <div className="w-16 h-16 rounded-full border-2 border-primary/10 overflow-hidden flex-shrink-0 bg-primary/5 flex items-center justify-center text-primary text-xl font-bold">
                      {doc.photo_url ? (
                        <img src={doc.photo_url} alt={doc.full_name} className="w-full h-full object-cover" />
                      ) : (
                        <span>{doc.full_name.substring(0, 2).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-gray-900 truncate group-hover:text-primary transition-colors flex items-center gap-1.5 text-lg">
                          {doc.full_name}
                          {doc.is_verified && (
                            <svg className="w-4 h-4 text-blue-500 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                            </svg>
                          )}
                        </h3>
                        {avgRating !== "New" && (
                          <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded text-xs font-bold">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {avgRating}
                          </div>
                        )}
                      </div>
                      <p className="text-sm font-medium text-primary mb-2">{doc.specialty}</p>
                      
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span className="truncate">{(doc.city as any)?.name_en}</span>
                        </div>
                        {doc.experience_years && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span>{doc.experience_years} Years Exp.</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs text-gray-500 font-medium">
                      {approvedReviews.length} {approvedReviews.length === 1 ? "Review" : "Reviews"}
                    </span>
                    <span className="text-sm font-semibold text-primary group-hover:underline">
                      View Profile &rarr;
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
