import { createClient } from "@/lib/supabase/server";
import { ScheduleForm } from "@/components/admin/ScheduleForm";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Schedule Edit — Admin" };

export default async function EditSchedulePage({ params }: { params: { id: string } }) {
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

  const [{ data: schedule }, { data: doctors }] = await Promise.all([
    supabase.from("doctor_schedules").select("*").eq("id", params.id).single(),
    doctorsQuery,
  ]);

  if (!schedule) notFound();

  // Protect against doctor trying to edit another doctor's schedule
  if (session?.role === "doctor_admin" && schedule.doctor_id !== loggedInDoctorId) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <a href="/admin/schedules" className="hover:text-[#1A6B3C] transition-colors">Schedules</a>
          <span>/</span>
          <span className="text-gray-900 font-medium">Edit Schedule</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Schedule Edit Karein</h1>
      </div>
      <ScheduleForm 
        doctors={doctors ?? []} 
        mode="edit" 
        initialData={schedule}
        isSuperAdmin={session?.role === "super_admin"}
        loggedInDoctorId={loggedInDoctorId}
      />
    </div>
  );
}
