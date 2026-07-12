import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import { MapPin, Star, Clock, FileText, CheckCircle2, ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { ReviewForm } from "@/components/public/ReviewForm";
import { ShareDoctorButton } from "@/components/public/ShareDoctorButton";
import { CopyPhoneButton } from "@/components/public/CopyPhoneButton";
import { DAY_NAMES, type DayOfWeek } from "@/types";
import type { Metadata, ResolvingMetadata } from "next";

type Props = {
  params: { id: string };
};

export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  const supabase = await createClient();
  const { data } = await supabase.from("doctors").select("full_name, specialty").eq("id", params.id).single();
  
  if (!data) return { title: "Doctor Not Found" };
  return { title: `${data.full_name} - ${data.specialty} | DoctorWaqt` };
}

export default async function DoctorProfilePage({ params }: Props) {
  const supabase = await createClient();

  // Fetch doctor with city
  const { data: doctor, error: doctorError } = await supabase
    .from("doctors")
    .select(`*, city:cities(name_en)`)
    .eq("id", params.id)
    .single();

  if (doctorError || !doctor) notFound();

  // Fetch schedules with hospital details
  const { data: schedules } = await supabase
    .from("doctor_schedules")
    .select(`
      id,
      day_of_week,
      start_time,
      end_time,
      slot_type,
      hospital:hospitals(id, name, address, phone)
    `)
    .eq("doctor_id", doctor.id)
    .eq("is_active", true);

  // Group schedules by hospital
  const schedulesByHospital = schedules?.reduce((acc: any, curr: any) => {
    const hospId = curr.hospital.id;
    if (!acc[hospId]) {
      acc[hospId] = {
        hospital: curr.hospital,
        schedules: []
      };
    }
    acc[hospId].schedules.push(curr);
    return acc;
  }, {}) || {};

  const hospitals = Object.values(schedulesByHospital);

  // Fetch approved reviews
  const { data: reviews } = await supabase
    .from("reviews")
    .select("id, rating, comment, created_at")
    .eq("doctor_id", doctor.id)
    .eq("is_approved", true)
    .order("created_at", { ascending: false });

  const avgRating = reviews && reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "New";

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      {/* Header Profile Section */}
      <div className="bg-primary/5 border-b border-primary/10 pt-24 pb-12 relative">
        {/* Breadcrumbs */}
        <div className="container-custom max-w-4xl absolute top-6 left-0 right-0">
          <nav className="flex items-center text-sm text-gray-500 gap-2 mb-8">
            <Link href="/" className="hover:text-primary transition-colors"><Home className="w-4 h-4" /></Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/search" className="hover:text-primary transition-colors">Doctors</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-900 font-medium truncate">{doctor.full_name}</span>
          </nav>
        </div>

        <div className="container-custom max-w-4xl mt-6">
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left relative">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white shadow-xl overflow-hidden flex-shrink-0 bg-primary/10 flex items-center justify-center text-primary text-4xl font-bold mx-auto md:mx-0 relative">
              {doctor.photo_url ? (
                <Image
                  src={doctor.photo_url}
                  alt={doctor.full_name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 128px, 160px"
                  priority
                />
              ) : (
                <span>{doctor.full_name.substring(0, 2).toUpperCase()}</span>
              )}
            </div>
            {/* Share Button (Desktop top-right of info, Mobile bottom of info handled in absolute for mobile?) */}
            <div className="absolute top-0 right-0 hidden md:block">
              <ShareDoctorButton doctorName={doctor.full_name} />
            </div>
            
            <div className="flex-1 relative w-full">
              <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2 justify-center md:justify-start">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 flex items-center gap-2 justify-center md:justify-start">
                  {doctor.full_name}
                  {doctor.is_verified && (
                    <svg className="w-6 h-6 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                  )}
                </h1>
                {avgRating !== "New" && (
                  <div className="flex items-center gap-1.5 bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm font-bold w-fit mx-auto md:mx-0">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    {avgRating} ({reviews?.length} Reviews)
                  </div>
                )}
              </div>
              <p className="text-xl font-medium text-primary mb-4">{doctor.specialty}</p>
              
              <div className="flex flex-wrap gap-4 justify-center md:justify-start text-sm text-gray-600">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  {(doctor.city as any)?.name_en}
                </div>
                {doctor.experience_years && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-gray-400" />
                    {doctor.experience_years} Years Experience
                  </div>
                )}
                {doctor.pmdc_number && (
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-gray-400" />
                    PMDC Verified
                  </div>
                )}
              </div>

              {doctor.qualifications && doctor.qualifications.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2 justify-center md:justify-start">
                  {doctor.qualifications.map((q: string) => (
                    <span key={q} className="bg-white border border-gray-200 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">
                      {q}
                    </span>
                  ))}
                </div>
              )}
              
              {/* Share button for Mobile */}
              <div className="mt-6 flex justify-center md:hidden">
                <ShareDoctorButton doctorName={doctor.full_name} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom max-w-4xl mt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Main Content: Schedules */}
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b pb-2">Availability & Hospitals</h2>
            
            {hospitals.length === 0 ? (
              <div className="card p-8 text-center text-gray-500 bg-white">
                <Clock className="w-10 h-10 mx-auto text-gray-300 mb-3" />
                No schedules available.
              </div>
            ) : (
              hospitals.map((h: any) => (
                <div key={h.hospital.id} className="card p-6 bg-white border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-1">
                        <Link href={`/hospitals/${h.hospital.id}`} className="hover:text-primary transition-colors">
                          {h.hospital.name}
                        </Link>
                      </h3>
                      <div className="flex flex-col gap-1 text-sm text-gray-500">
                        {h.hospital.address && (
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" /> 
                            <span>{h.hospital.address}</span>
                          </div>
                        )}
                        {h.hospital.phone && (
                          <CopyPhoneButton phone={h.hospital.phone} />
                        )}
                      </div>
                    </div>
                    {h.hospital.address && (
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.hospital.name}, ${h.hospital.address}`)}`}
                        target="_blank" rel="noopener noreferrer"
                        className="flex-shrink-0 text-primary hover:bg-primary-50 p-2 rounded-lg transition-colors border border-primary-100"
                        title="View on Map"
                      >
                        <MapPin className="w-5 h-5" />
                      </a>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-50">
                    {h.schedules.sort((a: any, b: any) => a.day_of_week - b.day_of_week).map((s: any) => (
                      <div key={s.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100">
                        <span className="font-semibold text-gray-700 text-sm">{DAY_NAMES[s.day_of_week as DayOfWeek]?.en}</span>
                        <div className="text-right">
                          <div className="text-sm font-medium text-primary">
                            {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                          </div>
                          {s.slot_type !== "regular" && (
                            <span className="text-[10px] uppercase tracking-wide font-bold text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded">
                              {s.slot_type}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}

            {/* Reviews List */}
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-2">Patient Reviews</h2>
              
              {!reviews || reviews.length === 0 ? (
                <div className="text-center p-8 bg-white rounded-xl border border-gray-100">
                  <FileText className="w-10 h-10 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">No reviews yet. Be the first to leave a review!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((r: any) => (
                    <div key={r.id} className="p-5 bg-white rounded-xl border border-gray-100">
                      <div className="flex items-center gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className={`w-4 h-4 ${star <= r.rating ? "fill-amber-400 text-amber-400" : "fill-gray-100 text-gray-200"}`} />
                        ))}
                      </div>
                      {r.comment && <p className="text-gray-700 text-sm leading-relaxed">{r.comment}</p>}
                      <p className="text-xs text-gray-400 mt-3">
                        {new Date(r.created_at).toLocaleDateString("en-US", { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar: Languages & Write Review */}
          <div className="space-y-6">
            <div className="card p-6 bg-white border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-3 text-sm uppercase tracking-wider border-b pb-2">Languages Spoken</h3>
              {doctor.languages && doctor.languages.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {doctor.languages.map((l: string) => (
                    <span key={l} className="bg-primary/5 text-primary px-3 py-1 rounded-full text-sm font-medium">
                      {l}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">English, Urdu</p>
              )}
            </div>

            {/* Review Form Component */}
            <ReviewForm doctorId={doctor.id} doctorName={doctor.full_name} />
          </div>

        </div>
      </div>
    </div>
  );
}
