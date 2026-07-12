"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveWeeklySchedule, deleteWeeklySchedule } from "@/app/admin/actions";
import { DAY_NAMES, DayOfWeek } from "@/types";

interface ScheduleFormProps {
  doctors: { id: string; full_name: string; specialty: string }[];
  mode: "create" | "edit";
  initialData?: any; // Expecting { doctor_id, clinic_name, address, days: [...] }
  isSuperAdmin?: boolean;
  loggedInDoctorId?: string | null;
}

const DAYS = [0, 1, 2, 3, 4, 5, 6] as DayOfWeek[];
const SLOT_TYPES = ["regular", "special", "holiday"] as const;

export function ScheduleForm({ doctors, mode, initialData, isSuperAdmin = true, loggedInDoctorId = null }: ScheduleFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Initialize weekly grid state
  const defaultDays = DAYS.map((day) => ({
    id: null, // null for new, uuid for existing
    day_of_week: day,
    is_active: false,
    start_time: "09:00",
    end_time: "17:00",
    slot_type: "regular"
  }));

  const [form, setForm] = useState({
    doctor_id: initialData?.doctor_id ?? loggedInDoctorId ?? (doctors[0]?.id ?? ""),
    clinic_name: initialData?.clinic_name ?? "",
    old_clinic_name: initialData?.clinic_name ?? "",
    address: initialData?.address ?? "",
    days: defaultDays,
  });

  useEffect(() => {
    if (mode === "edit" && initialData?.days) {
      // Merge initialData days into our defaultDays grid
      const mergedDays = [...defaultDays];
      
      initialData.days.forEach((d: any) => {
        const index = mergedDays.findIndex(md => md.day_of_week === d.day_of_week);
        if (index !== -1) {
          mergedDays[index] = {
            id: d.id,
            day_of_week: d.day_of_week,
            is_active: d.is_active,
            start_time: d.start_time?.slice(0, 5) || "09:00",
            end_time: d.end_time?.slice(0, 5) || "17:00",
            slot_type: d.slot_type || "regular"
          };
        }
      });
      
      setForm(prev => ({ ...prev, days: mergedDays }));
    }
  }, [mode, initialData]);

  const updateField = (field: string, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const updateDay = (dayIndex: number, field: string, value: any) => {
    setForm(prev => {
      const newDays = [...prev.days];
      newDays[dayIndex] = { ...newDays[dayIndex], [field]: value };
      return { ...prev, days: newDays };
    });
  };

  const copyTimeToAllActive = (dayIndex: number) => {
    const source = form.days[dayIndex];
    if (!source.is_active) return;
    
    setForm(prev => {
      const newDays = prev.days.map((d, idx) => {
        if (d.is_active && idx !== dayIndex) {
          return { ...d, start_time: source.start_time, end_time: source.end_time, slot_type: source.slot_type };
        }
        return d;
      });
      return { ...prev, days: newDays };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.doctor_id) return setError("Doctor selection is required.");
    if (!form.clinic_name) return setError("Clinic name is required.");
    
    const activeDays = form.days.filter(d => d.is_active);
    if (activeDays.length === 0) {
      return setError("Please enable at least one day in the schedule.");
    }
    
    for (const d of activeDays) {
      if (d.start_time >= d.end_time) {
        return setError(`Invalid time range on ${DAY_NAMES[d.day_of_week as DayOfWeek]?.en}. End time must be after start time.`);
      }
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("payload", JSON.stringify(form));

      const res = await saveWeeklySchedule(formData);

      if (res?.error) {
        setError(res.error);
        setLoading(false);
      } else {
        setSuccess(true);
        setTimeout(() => router.push("/admin/schedules"), 2000);
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete ALL schedules for this clinic?")) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("doctor_id", form.doctor_id);
      formData.append("clinic_name", form.old_clinic_name || form.clinic_name);
      
      const res = await deleteWeeklySchedule(formData);
      if (res?.error) {
        setError(res.error);
        setLoading(false);
      } else {
        // Will be redirected by the action
      }
    } catch {
      setError("Something went wrong while deleting.");
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="card p-10 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-1">
          {mode === "create" ? "Weekly schedule created successfully!" : "Weekly schedule updated successfully!"}
        </h3>
        <p className="text-gray-400 text-sm">Returning to the list...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      {/* Doctor & Clinic */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide border-b border-gray-100 pb-2">
          General Details
        </h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Doctor <span className="text-red-500">*</span>
          </label>
          <select value={form.doctor_id} onChange={(e) => updateField("doctor_id", e.target.value)}
            className="input-base" disabled={loading || !isSuperAdmin || mode === "edit"}>
            {doctors.length === 0 ? (
              <option value="">— Add a doctor first —</option>
            ) : (
              doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.full_name} ({d.specialty})</option>
              ))
            )}
          </select>
          {mode === "edit" && <p className="text-xs text-gray-500 mt-1">Doctor cannot be changed when editing.</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Clinic Name <span className="text-red-500">*</span>
            </label>
            <input type="text" value={form.clinic_name} onChange={(e) => updateField("clinic_name", e.target.value)}
              placeholder="e.g., Al-Shifa Clinic" className="input-base" disabled={loading} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Full Address
            </label>
            <input type="text" value={form.address} onChange={(e) => updateField("address", e.target.value)}
              placeholder="Full clinic address" className="input-base" disabled={loading} />
          </div>
        </div>
      </div>

      {/* Weekly Grid */}
      <div className="card p-6">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-4">
          <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">
            Weekly Timings
          </h2>
        </div>
        
        <div className="space-y-3">
          {form.days.map((day, index) => (
            <div key={day.day_of_week} className={`p-4 rounded-xl border transition-all ${day.is_active ? 'bg-white border-[#1A6B3C]/30 shadow-sm' : 'bg-gray-50 border-gray-100 opacity-70'}`}>
              <div className="flex flex-col md:flex-row gap-4 items-center">
                
                {/* Day Toggle */}
                <div className="w-full md:w-48 flex items-center justify-between md:justify-start gap-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div onClick={() => updateDay(index, "is_active", !day.is_active)}
                      className={`w-11 h-6 rounded-full transition-all duration-200 flex items-center px-0.5 cursor-pointer ${day.is_active ? "bg-[#1A6B3C]" : "bg-gray-300"}`}>
                      <div className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${day.is_active ? "translate-x-5" : "translate-x-0"}`} />
                    </div>
                    <span className={`font-semibold ${day.is_active ? 'text-gray-900' : 'text-gray-500'}`}>
                      {DAY_NAMES[day.day_of_week as DayOfWeek]?.en}
                    </span>
                  </label>
                </div>

                {/* Timings */}
                <div className={`flex-1 grid grid-cols-1 md:grid-cols-3 gap-3 transition-opacity duration-300 ${day.is_active ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1 md:hidden">Start Time</label>
                    <input type="time" value={day.start_time} onChange={(e) => updateDay(index, "start_time", e.target.value)}
                      className="input-base text-sm py-2" disabled={!day.is_active || loading} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1 md:hidden">End Time</label>
                    <input type="time" value={day.end_time} onChange={(e) => updateDay(index, "end_time", e.target.value)}
                      className="input-base text-sm py-2" disabled={!day.is_active || loading} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1 md:hidden">Slot Type</label>
                    <select value={day.slot_type} onChange={(e) => updateDay(index, "slot_type", e.target.value)}
                      className="input-base text-sm py-2" disabled={!day.is_active || loading}>
                      {SLOT_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                    </select>
                  </div>
                </div>

                {/* Copy Button */}
                {day.is_active && (
                  <button type="button" onClick={() => copyTimeToAllActive(index)}
                    className="hidden md:flex flex-shrink-0 p-2 text-gray-400 hover:text-[#1A6B3C] hover:bg-emerald-50 rounded-lg transition-colors"
                    title="Copy timings to all active days">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <a href="/admin/schedules" className="btn-secondary text-sm">Cancel</a>
        <div className="flex items-center gap-3">
          {mode === "edit" && (
            <button type="button" onClick={handleDelete} disabled={loading}
              className="px-4 py-2.5 text-sm font-medium text-red-600 border-2 border-red-200 rounded-lg hover:bg-red-50 transition-all">
              Delete All
            </button>
          )}
          <button id="schedule-form-submit" type="submit" disabled={loading} className="btn-primary text-sm px-6 shadow-md hover:shadow-lg">
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Saving...
              </span>
            ) : mode === "create" ? "Save Weekly Schedule" : "Update Schedule"}
          </button>
        </div>
      </div>
    </form>
  );
}
