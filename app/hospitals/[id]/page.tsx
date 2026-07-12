import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { MapPin, Phone, Building2, Clock, Star, Map as MapIcon, ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { CopyPhoneButton } from "@/components/public/CopyPhoneButton";
import { DAY_NAMES } from "@/types";
import type { Metadata, ResolvingMetadata } from "next";

type Props = {
  params: { id: string };
};

export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  const supabase = await createClient();
  const { data } = await supabase.from("hospitals").select("name").eq("id", params.id).single();
  
  if (!data) return { title: "Hospital Not Found" };
  return { title: `${data.name} - Doctors & Timings | DoctorWaqt` };
}

export default async function HospitalProfilePage({ params }: Props) {
  const supabase = await createClient();

  // Fetch hospital
  const { data: hospital, error: hospError } = await supabase
    .from("hospitals")
    .select("*, city:cities(name_en)")
    .eq("id", params.id)
    .single();

  if (hospError || !hospital) notFound();

  // Fetch schedules for this hospital
  const { data: schedules } = await supabase
    .from("doctor_schedules")
    .select(`
      id, day_of_week, start_time, end_time, slot_type,
      doctor:doctors(id, full_name, specialty, photo_url, is_verified, avg_rating)
    `)
    .eq("hospital_id", params.id)
    .eq("is_active", true)
    .order("day_of_week")
    .order("start_time");

  // Group by doctor
  const doctorsMap = new Map();
  schedules?.forEach((s) => {
    const doc: any = s.doctor;
    if (!doc) return;
    
    if (!doctorsMap.has(doc.id)) {
      doctorsMap.set(doc.id, {
        doctor: doc,
        schedules: []
      });
    }
    doctorsMap.get(doc.id).schedules.push(s);
  });

  const hospitalDoctors = Array.from(doctorsMap.values());

  const googleMapsUrl = hospital.address 
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hospital.name}, ${hospital.address}, ${(hospital.city as any)?.name_en}`)}`
    : null;

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      {/* Header Profile Section */}
      <div className="bg-primary/5 border-b border-primary/10 pt-24 pb-12 relative">
        {/* Breadcrumbs */}
        <div className="container-custom max-w-4xl absolute top-6 left-0 right-0">
          <nav className="flex items-center text-sm text-gray-500 gap-2 mb-8">
            <Link href="/" className="hover:text-primary transition-colors"><Home className="w-4 h-4" /></Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/hospitals" className="hover:text-primary transition-colors">Hospitals</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-900 font-medium truncate">{hospital.name}</span>
          </nav>
        </div>

        <div className="container-custom max-w-4xl mt-6">
          <div className="flex flex-col md:flex-row gap-6 items-center md:items-start text-center md:text-left">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl border-4 border-white shadow-xl overflow-hidden flex-shrink-0 bg-white flex items-center justify-center text-primary mx-auto md:mx-0">
              <Building2 className="w-12 h-12 md:w-16 md:h-16 opacity-80" />
            </div>
            <div className="flex-1 mt-2">
              <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2 justify-center md:justify-start">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 flex items-center gap-2">
                  {hospital.name}
                  {hospital.is_verified && (
                    <svg className="w-6 h-6 text-emerald-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                  )}
                </h1>
              </div>
              
              <div className="flex flex-col gap-2 mt-4 text-gray-600">
                <div className="flex items-center gap-2 justify-center md:justify-start text-base">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <span>
                    {hospital.address ? `${hospital.address}, ` : ""}
                    <span className="font-medium text-gray-900">{(hospital.city as any)?.name_en}</span>
                  </span>
                </div>
                {hospital.phone && (
                  <div className="flex items-center justify-center md:justify-start">
                    <CopyPhoneButton phone={hospital.phone} />
                  </div>
                )}
              </div>

              {googleMapsUrl && (
                <div className="mt-6 flex justify-center md:justify-start">
                  <a 
                    href={googleMapsUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white border border-gray-200 hover:border-primary hover:text-primary text-gray-700 px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm"
                  >
                    <MapIcon className="w-4 h-4" />
                    View on Google Maps
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom max-w-4xl mt-8 space-y-8">
        <div className="flex items-center justify-between border-b pb-2">
          <h2 className="text-2xl font-bold text-gray-900">Doctors at this Hospital ({hospitalDoctors.length})</h2>
        </div>

        {hospitalDoctors.length === 0 ? (
          <div className="card p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Clock className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">No Doctors</h3>
            <p className="text-gray-500">No doctor schedules have been added for this hospital yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {hospitalDoctors.map((item) => {
              const doc = item.doctor;
              const docSchedules = item.schedules;
              const avgRating = doc.avg_rating && doc.avg_rating > 0 ? Number(doc.avg_rating).toFixed(1) : "New";

              return (
                <div key={doc.id} className="card bg-white border border-gray-100 overflow-hidden">
                  <div className="p-5 border-b border-gray-50 bg-gray-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <Link href={`/doctors/${doc.id}`} className="flex items-center gap-4 group">
                      <div className="w-14 h-14 rounded-full border-2 border-primary/10 overflow-hidden flex-shrink-0 bg-primary/5 flex items-center justify-center text-primary text-xl font-bold group-hover:scale-105 transition-transform relative">
                        {doc.photo_url ? (
                          <Image src={doc.photo_url} alt={doc.full_name} fill className="object-cover" sizes="56px" />
                        ) : (
                          <span>{doc.full_name.substring(0, 2).toUpperCase()}</span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg group-hover:text-primary transition-colors flex items-center gap-1.5">
                          {doc.full_name}
                          {doc.is_verified && (
                            <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                            </svg>
                          )}
                        </h3>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-sm font-medium text-primary">{doc.specialty}</span>
                          {avgRating !== "New" && (
                            <span className="flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                              {avgRating}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                    <Link href={`/doctors/${doc.id}`} className="text-sm font-semibold text-primary hover:underline whitespace-nowrap">
                      Full Profile &rarr;
                    </Link>
                  </div>
                  
                  <div className="p-5">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Timings at this hospital</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {docSchedules.map((s: any) => (
                        <div key={s.id} className="flex flex-col p-3 rounded-lg border border-gray-100 bg-white">
                          <span className="font-semibold text-gray-800 text-sm mb-1">{DAY_NAMES[s.day_of_week as keyof typeof DAY_NAMES]?.en}</span>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                              {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                            </span>
                            {s.slot_type !== "regular" && (
                              <span className="text-[10px] uppercase tracking-wide font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                                {s.slot_type}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
