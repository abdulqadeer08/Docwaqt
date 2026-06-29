import { createClient } from "@/lib/supabase/server";
import { ScheduleForm } from "@/components/admin/ScheduleForm";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Schedule Edit — Admin" };

export default async function EditSchedulePage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const [{ data: schedule }, { data: doctors }, { data: hospitals }] = await Promise.all([
    supabase.from("doctor_schedules").select("*").eq("id", params.id).single(),
    supabase.from("doctors").select("id, full_name, specialty").order("full_name"),
    supabase.from("hospitals").select("id, name").order("name"),
  ]);
  if (!schedule) notFound();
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
      <ScheduleForm doctors={doctors ?? []} hospitals={hospitals ?? []} mode="edit" initialData={schedule} />
    </div>
  );
}
