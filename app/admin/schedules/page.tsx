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
    .select(`id, doctor_id, day_of_week, start_time, end_time, slot_type, is_active, clinic_name, address, doctor:doctors(full_name, specialty)`)
    .order("day_of_week")
    .order("start_time");

  if (session?.role === "doctor_admin") {
    const { data: doctor } = await supabase.from("doctors").select("id").eq("user_id", session.id).single();
    if (doctor) query = query.eq("doctor_id", doctor.id);
  }

  const { data: schedules, error } = await query;

  const groupedSchedules = Object.values((schedules || []).reduce((acc, curr) => {
    const key = `${curr.doctor_id}_${curr.clinic_name}`;
    if (!acc[key]) {
      acc[key] = { id: curr.id, doctor_id: curr.doctor_id, doctor: curr.doctor, clinic_name: curr.clinic_name, address: curr.address, is_active: false, days: [] };
    }
    acc[key].days.push(curr.day_of_week);
    if (curr.is_active) acc[key].is_active = true;
    return acc;
  }, {} as Record<string, any>));

  const DAY_COLORS: Record<number, string> = {
    0: "text-orange-300 bg-orange-400/10 border-orange-400/20",
    1: "text-blue-300 bg-blue-400/10 border-blue-400/20",
    2: "text-purple-300 bg-purple-400/10 border-purple-400/20",
    3: "text-teal-300 bg-teal-400/10 border-teal-400/20",
    4: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
    5: "text-rose-300 bg-rose-400/10 border-rose-400/20",
    6: "text-amber-300 bg-amber-400/10 border-amber-400/20",
  };

  return (
    <div className="space-y-6">
      <Suspense fallback={null}><SuccessBanner /></Suspense>

      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl p-6 md:p-8" style={{ background: "linear-gradient(135deg, rgba(13,148,136,0.2) 0%, rgba(5,14,26,0.4) 60%)", border: "1px solid rgba(13,148,136,0.25)", backdropFilter: "blur(20px)" }}>
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full" style={{ background: "radial-gradient(circle, rgba(13,148,136,0.25) 0%, transparent 70%)", transform: "translate(30%, -40%)" }} />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-teal-400 text-xs font-bold tracking-widest uppercase mb-2">Availability Management</p>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Weekly Schedules</h1>
            <p className="text-white/50 text-sm mt-2"><span className="text-teal-300 font-bold">{groupedSchedules.length}</span> clinic schedules configured</p>
          </div>
          <Link href="/admin/schedules/new" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0" style={{ background: "linear-gradient(135deg, #0d9488, #0f766e)", boxShadow: "0 0 20px rgba(13,148,136,0.3)" }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
            Add New Schedule
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(20px)" }}>
        {groupedSchedules.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center" style={{ background: "rgba(13,148,136,0.15)", border: "1px solid rgba(13,148,136,0.3)" }}>
              <svg className="w-10 h-10 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No schedules yet</h3>
            <p className="text-white/50 text-sm mb-8">Add a doctor first, then configure their weekly availability.</p>
            <Link href="/admin/schedules/new" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white" style={{ background: "linear-gradient(135deg, #0d9488, #0f766e)" }}>Add Schedule</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <tr>
                  {["Doctor", "Clinic", "Working Days", "Status", ""].map((h) => (
                    <th key={h} className={`py-4 font-bold text-[10px] uppercase tracking-widest text-white/30 ${h === "" ? "text-right pr-6" : "text-left"} ${h === "Doctor" ? "pl-6" : "pl-4"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {groupedSchedules.map((g: any, i: number) => (
                  <tr key={`${g.doctor_id}_${g.clinic_name}`} className="group transition-colors hover:bg-white/[0.03]" style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.04)" : undefined }}>
                    <td className="pl-6 pr-4 py-4">
                      <p className="font-semibold text-white">{g.doctor?.full_name}</p>
                      <p className="text-[10px] text-white/40 mt-0.5 tracking-wider uppercase">{g.doctor?.specialty}</p>
                    </td>
                    <td className="px-4 py-4 text-white/60">{g.clinic_name}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {Array.from(new Set(g.days)).sort().map((day: any) => (
                          <span key={day} className={`text-[10px] font-bold px-2 py-1 rounded-md border ${DAY_COLORS[day as number]}`}>
                            {DAY_NAMES[day as DayOfWeek]?.short}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {g.is_active ? (
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-300 bg-emerald-400/10 px-3 py-1.5 rounded-full border border-emerald-400/20"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />Active</span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-red-300 bg-red-400/10 px-3 py-1.5 rounded-full border border-red-400/20"><span className="w-1.5 h-1.5 rounded-full bg-red-400" />Inactive</span>
                      )}
                    </td>
                    <td className="pr-6 pl-4 py-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`/admin/schedules/${g.id}/edit`} className="p-2 rounded-lg text-white/40 hover:text-blue-400 transition-colors" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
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
                          confirmMessage="Delete this entire weekly schedule? This cannot be undone."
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