import { createClient } from "@/lib/supabase/server";
import { MapPin, Phone, Building2, Search } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Hospitals & Clinics — DoctorWaqt" };

type Props = {
  searchParams: { [key: string]: string | string[] | undefined };
};

export default async function HospitalsPage({ searchParams }: Props) {
  const supabase = await createClient();

  const city = typeof searchParams.city === "string" ? searchParams.city : "";
  const q = typeof searchParams.q === "string" ? searchParams.q : "";

  let query = supabase
    .from("hospitals")
    .select(`
      id,
      name,
      address,
      phone,
      is_verified,
      city:cities!inner(name_en)
    `)
    .order("name");

  if (q) {
    query = query.ilike("name", `%${q}%`);
  }

  if (city) {
    query = query.eq("city.name_en", city);
  }

  const { data: hospitals, error } = await query;
  
  // Fetch cities for filter
  const { data: citiesList } = await supabase.from("cities").select("name_en").order("name_en");

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      {/* Header */}
      <div className="bg-primary/5 border-b border-primary/10 pt-24 pb-12">
        <div className="container-custom text-center max-w-2xl">
          <Building2 className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Hospitals & Clinics</h1>
          <p className="text-gray-600 text-lg">
            Find the best healthcare facilities in your city.
          </p>
        </div>
      </div>

      <div className="container-custom py-8">
        {/* Filters */}
        <div className="bg-white rounded-2xl p-2 shadow-sm max-w-3xl mx-auto mb-10 flex flex-col sm:flex-row gap-2 border border-gray-200">
          <form action="/hospitals" method="GET" className="flex-1 flex flex-col sm:flex-row gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text" name="q" defaultValue={q}
                placeholder="Hospital ka naam..."
                className="w-full pl-10 pr-4 py-3 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
              />
            </div>
            <div className="w-px bg-gray-200 hidden sm:block"></div>
            <div className="relative sm:w-48 flex-shrink-0">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select name="city" defaultValue={city} className="w-full pl-10 pr-8 py-3 text-gray-700 bg-transparent text-sm focus:outline-none appearance-none cursor-pointer">
                <option value="">All Cities</option>
                {citiesList?.map((c) => (
                  <option key={c.name_en} value={c.name_en}>{c.name_en}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="bg-primary hover:bg-primary-light text-white font-semibold px-6 py-3 rounded-xl transition-colors">
              Filter
            </button>
          </form>
        </div>

        {/* Results */}
        {error ? (
          <div className="card p-8 text-center text-red-500">Error: {error.message}</div>
        ) : hospitals?.length === 0 ? (
          <div className="card p-12 text-center">
            <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-1">Koi Hospital Nahi Mila</h2>
            <p className="text-gray-500">Apni search badal kar dubara try karein.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hospitals?.map((hosp) => (
              <Link href={`/hospitals/${hosp.id}`} key={hosp.id} className="card p-6 bg-white border border-gray-100 hover:border-primary/40 hover:shadow-lg transition-all group block">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <Building2 className="w-6 h-6" />
                  </div>
                  {hosp.is_verified && (
                    <span className="bg-emerald-50 text-emerald-600 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-100">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                      </svg>
                      Verified
                    </span>
                  )}
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary transition-colors">{hosp.name}</h3>
                
                <div className="space-y-2 mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0 group-hover:text-primary transition-colors" />
                    <span>
                      {hosp.address ? `${hosp.address}, ` : ""}
                      <span className="font-medium text-gray-900">{(hosp.city as any)?.name_en}</span>
                    </span>
                  </div>
                  {hosp.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4 text-gray-400 flex-shrink-0 group-hover:text-primary transition-colors" />
                      <span>{hosp.phone}</span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
