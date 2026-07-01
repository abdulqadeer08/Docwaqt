import { createClient } from "@/lib/supabase/server";
import { ScheduleForm } from "@/components/admin/ScheduleForm";
import { getSession } from "@/lib/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Naya Schedule — Admin" };

export default async function NewSchedulePage() {
  const session = await getSession();
  const supabase = await createClient();
  
  let doctorsQuery = supabase.from("doctors").select("id, full_name, specialty").order("full_name");
  let loggedInDoctorId = null;

  if (session?.role === "doctor_admin") {
    const { data: docData } = await supabase.from("doctors").select("id").eq("user_id", session.id).single();
    if (docData) {
      loggedInDoctorId = docData.id;
      doctorsQuery = doctorsQuery.eq("id", docData.id);
    }
  }

  const { data: doctors } = await doctorsQuery;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <a href="/admin/schedules" className="hover:text-[#1A6B3C] transition-colors">Schedules</a>
          <span>/</span>
          <span className="text-gray-900 font-medium">Naya Schedule</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Naya Schedule Add Karein</h1>
        <p className="text-sm text-gray-500 mt-1">Doctor ki timing aur clinic details set karein.</p>
      </div>
      <ScheduleForm 
        doctors={doctors ?? []} 
        mode="create" 
        isSuperAdmin={session?.role === "super_admin"}
        loggedInDoctorId={loggedInDoctorId}
      />
    </div>
  );
}
