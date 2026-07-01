import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { DAY_NAMES } from "@/types";
import { formatTimeRange } from "@/lib/utils";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deleteSchedule } from "@/app/admin/actions";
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
      id, day_of_week, start_time, end_time, slot_type, is_active, clinic_name, address,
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
          <h1 className="text-2xl font-bold text-gray-900">Doctor Schedules</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {schedules?.length ?? 0} total schedules
          </p>
        </div>
        <Link href="/admin/schedules/new" className="btn-primary flex items-center gap-2 text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Naya Schedule Add Karein
        </Link>
      </div>

      <div className="card overflow-hidden">
        {!schedules || schedules.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-16 h-16 rounded-full bg-violet-50 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-gray-700 font-semibold mb-1">Koi schedule nahi hai abhi</h3>
            <p className="text-gray-400 text-sm mb-4">Pehle hospital aur doctor add karein, phir schedule banayein</p>
            <Link href="/admin/schedules/new" className="btn-primary text-sm">
              Schedule Add Karein
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Doctor</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Clinic</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Din</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Time</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Type</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Status</th>
                  <th className="text-right px-5 py-3.5 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {schedules.map((s) => (
                  <tr key={s.id} className="table-row-hover">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{(s.doctor as any)?.full_name}</p>
                      <p className="text-xs text-gray-400">{(s.doctor as any)?.specialty}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{s.clinic_name}</td>
                    <td className="px-5 py-4">
                      <span className={`badge text-xs font-medium px-2.5 py-1 rounded-full ${DAY_COLORS[s.day_of_week]}`}>
                        {DAY_NAMES[s.day_of_week as keyof typeof DAY_NAMES]?.en}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-700 font-medium">
                      {formatTimeRange(s.start_time, s.end_time)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge text-xs px-2.5 py-1 rounded-full ${
                        s.slot_type === "regular" ? "bg-gray-100 text-gray-600" :
                        s.slot_type === "special" ? "bg-blue-100 text-blue-700" :
                        "bg-red-100 text-red-700"
                      }`}>
                        {s.slot_type}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {s.is_active ? (
                        <span className="badge-success">Active</span>
                      ) : (
                        <span className="badge-error">Inactive</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/schedules/${s.id}/edit`}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-[#1A6B3C] hover:bg-emerald-50 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </Link>
                        <DeleteButton
                          action={deleteSchedule.bind(null, s.id)}
                          confirmMessage="Is schedule ko delete karna chahte hain?"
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
