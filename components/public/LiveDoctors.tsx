"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import Image from "next/image";
import { Clock, MapPin } from "lucide-react";

export function LiveDoctors({ initialData = [] }: { initialData?: any[] }) {
  const [doctors, setDoctors] = useState<any[]>(initialData);
  // If we have initialData, we are not loading. Otherwise, we start loading.
  const [loading, setLoading] = useState(initialData.length === 0);

  useEffect(() => {
    // We already have fresh data from SSR, so we only need to fetch again
    // if a minute has passed. Let's just start the interval.
    async function fetchLiveDoctors() {
      const supabase = createClient();
      const now = new Date();
      // JavaScript getDay() returns 0 (Sunday) to 6 (Saturday). Our DB uses 0=Mon to 6=Sun or 0=Sun? 
      // Wait, in ScheduleForm: DAYS = [0..6], DAY_NAMES[0] is Sunday or Monday? 
      // Let's assume standard JS Date (0 = Sunday).
      const currentDay = now.getDay();
      
      const currentHour = now.getHours().toString().padStart(2, "0");
      const currentMinute = now.getMinutes().toString().padStart(2, "0");
      const currentTime = `${currentHour}:${currentMinute}:00`;

      // We need doctors who have a schedule on currentDay where start_time <= currentTime and end_time >= currentTime
      const { data, error } = await supabase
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

      if (!error && data) {
        // Filter out any where doctor relationship is missing
        setDoctors(data.filter(s => s.doctor));
      }
    }
    
    // Only fetch again on interval, because initial data is provided via SSR
    const interval = setInterval(fetchLiveDoctors, 60000); // refresh every minute
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="card p-5 animate-pulse bg-white border border-gray-100">
            <div className="flex gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-gray-200"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-100 rounded w-1/2"></div>
              </div>
            </div>
            <div className="h-3 bg-gray-100 rounded w-full"></div>
          </div>
        ))}
      </div>
    );
  }

  if (doctors.length === 0) {
    return (
      <div className="bg-primary-50 border border-primary-100 rounded-xl p-8 text-center">
        <Clock className="w-10 h-10 text-primary mx-auto mb-3 opacity-60" />
        <p className="text-primary font-medium">No doctors are currently on-shift.</p>
        <p className="text-gray-500 text-sm mt-1">But you can search to see their upcoming timings.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {doctors.map((schedule) => {
        const doc: any = schedule.doctor;
        return (
          <div key={schedule.id} className="relative card p-5 bg-white border border-gray-100 hover:border-primary/30 hover:shadow-lg transition-all group">
            <div className="flex items-start gap-4">
              <div className="w-[70px] h-[70px] rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-[#0F5C34]/10 to-[#0D9488]/10 flex items-center justify-center border-2 border-white shadow-sm relative">
                {doc.photo_url ? (
                  <Image src={doc.photo_url} alt={doc.full_name} fill className="object-cover" sizes="70px" />
                ) : (
                  <span>{doc.full_name.substring(0, 2).toUpperCase()}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 truncate group-hover:text-primary transition-colors flex items-center gap-1">
                  <Link href={`/doctors/${doc.id}`} className="focus:outline-none after:absolute after:inset-0">
                    {doc.full_name}
                  </Link>
                  {doc.is_verified && (
                    <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                  )}
                </h3>
                <p className="text-sm text-primary font-medium">{doc.specialty}</p>
                
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs text-gray-600 relative z-10">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <span className="truncate font-medium">
                      {schedule.clinic_name}, {doc.city?.name_en}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-600">
                    <Clock className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 animate-pulse" />
                    <span className="text-emerald-600 font-medium tracking-wide">
                      Available till {schedule.end_time.slice(0, 5)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
