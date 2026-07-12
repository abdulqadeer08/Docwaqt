import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { DAY_NAMES, DayOfWeek } from "@/types";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deleteWeeklySchedule } from "@/app/admin/actions";
import { SuccessBanner } from "@/components/admin/SuccessBanner";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Schedules — Admin" };

export default async function AdminSchedulesPage() {
  const session = await getSession();
  const supabase = await createClient();

  let query = supabase
    .from("doctor_schedules")
    .select(`
      id, doctor_id, day_of_week, start_time, end_time, slot_type, is_active, clinic_name, address,
      doctor:doctors(full_name, specialty)
    `)
    .order("day_of_week")
    .order("start_time");

  if (session?.role === "doctor_admin") {
    const { data: doctor } = await supabase
      .from("doctors")
      .select("id")
      .eq("user_id", session.id)
      .single();
    
    if (doctor) {
      query = query.eq("doctor_id", doctor.id);
    }
  }

  const { data: schedules, error } = await query;

  const groupedSchedules = Object.values((schedules || []).reduce((acc, curr) => {
    const key = `${curr.doctor_id}_${curr.clinic_name}`;
    if (!acc[key]) {
      acc[key] = {
        id: curr.id, // Using first ID for routing
        doctor_id: curr.doctor_id,
        doctor: curr.doctor,
        clinic_name: curr.clinic_name,
        address: curr.address,
        is_active: false,
        days: []
      };
    }
    acc[key].days.push(curr.day_of_week);
    if (curr.is_active) acc[key].is_active = true;
    return acc;
  }, {} as Record<string, any>));

  const DAY_COLORS: Record<number, string> = {
    0: "bg-orange-100 text-orange-700",
    1: "bg-blue-100 text-blue-700",
    2: "bg-purple-100 text-purple-700",
    3: "bg-teal-100 text-teal-700",
    4: "bg-emerald-100 text-emerald-700",
    5: "bg-rose-100 text-rose-700",
    6: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="space-y-6">
      {/* Success Banner */}
      <Suspense fallback={null}>
        <SuccessBanner />
      </Suspense>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Weekly Schedules</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {groupedSchedules.length} clinic schedules
          </p>
        </div>
        <Link href="/admin/schedules/new" className="btn-primary flex items-center gap-2 text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add New Schedule
        </Link>
      </div>

      <div className="card overflow-hidden">
        {groupedSchedules.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-16 h-16 rounded-full bg-violet-50 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-gray-700 font-semibold mb-1">No schedules available</h3>
            <p className="text-gray-400 text-sm mb-4">Add a doctor first, then create a schedule</p>
            <Link href="/admin/schedules/new" className="btn-primary text-sm">
              Add Schedule
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Doctor</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Clinic</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Working Days</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Status</th>
                  <th className="text-right px-5 py-3.5 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {groupedSchedules.map((g) => (
                  <tr key={`${g.doctor_id}_${g.clinic_name}`} className="table-row-hover">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{g.doctor?.full_name}</p>
                      <p className="text-xs text-gray-400">{g.doctor?.specialty}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{g.clinic_name}</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {Array.from(new Set(g.days)).sort().map((day: any) => (
                          <span key={day} className={`badge text-xs font-medium px-2 py-0.5 rounded-md ${DAY_COLORS[day as number]}`}>
                            {DAY_NAMES[day as DayOfWeek]?.short}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {g.is_active ? (
                        <span className="badge-success">Active</span>
                      ) : (
                        <span className="badge-error">Inactive</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/schedules/${g.id}/edit`}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-[#1A6B3C] hover:bg-emerald-50 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </Link>
                        <DeleteButton
                          action={async () => {
                            "use server";
                            const formData = new FormData();
                            formData.append("doctor_id", g.doctor_id);
                            formData.append("clinic_name", g.clinic_name);
                            const res = await deleteWeeklySchedule(formData);
                            if (res?.error) return { error: res.error };
                          }}
                          confirmMessage="Are you sure you want to delete the schedule for this entire week?"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
