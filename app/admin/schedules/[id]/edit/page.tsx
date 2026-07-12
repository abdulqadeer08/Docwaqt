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

  // 1. Fetch the single schedule to know which doctor & clinic we are editing
  const { data: baseSchedule } = await supabase.from("doctor_schedules").select("*").eq("id", params.id).single();
  if (!baseSchedule) notFound();

  // Protect against doctor trying to edit another doctor's schedule
  if (session?.role === "doctor_admin" && baseSchedule.doctor_id !== loggedInDoctorId) {
    notFound();
  }

  // 2. Fetch ALL schedules for that doctor and clinic
  const [{ data: allSchedules }, { data: doctors }] = await Promise.all([
    supabase
      .from("doctor_schedules")
      .select("*")
      .eq("doctor_id", baseSchedule.doctor_id)
      .eq("clinic_name", baseSchedule.clinic_name),
    doctorsQuery,
  ]);

  const initialData = {
    doctor_id: baseSchedule.doctor_id,
    clinic_name: baseSchedule.clinic_name,
    address: baseSchedule.address,
    days: allSchedules || []
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <a href="/admin/schedules" className="hover:text-[#1A6B3C] transition-colors">Schedules</a>
          <span>/</span>
          <span className="text-gray-900 font-medium">Edit Weekly Schedule</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Weekly Schedule</h1>
      </div>
      <ScheduleForm 
        doctors={doctors ?? []} 
        mode="edit" 
        initialData={initialData}
        isSuperAdmin={session?.role === "super_admin"}
        loggedInDoctorId={loggedInDoctorId}
      />
    </div>
  );
}
