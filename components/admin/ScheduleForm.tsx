"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSchedule, updateSchedule, deleteSchedule } from "@/app/admin/actions";
import { DAY_NAMES } from "@/types";

interface ScheduleFormProps {
  doctors: { id: string; full_name: string; specialty: string }[];
  mode: "create" | "edit";
  initialData?: any;
  isSuperAdmin?: boolean;
  loggedInDoctorId?: string | null;
}

const DAYS = [0, 1, 2, 3, 4, 5, 6] as const;
const SLOT_TYPES = ["regular", "special", "holiday"] as const;

export function ScheduleForm({ doctors, mode, initialData, isSuperAdmin = true, loggedInDoctorId = null }: ScheduleFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    doctor_id: initialData?.doctor_id ?? loggedInDoctorId ?? (doctors[0]?.id ?? ""),
    clinic_name: initialData?.clinic_name ?? "",
    address: initialData?.address ?? "",
    day_of_week: initialData?.day_of_week ?? 1,
    start_time: initialData?.start_time?.slice(0, 5) ?? "09:00",
    end_time: initialData?.end_time?.slice(0, 5) ?? "14:00",
    slot_type: initialData?.slot_type ?? "regular",
    is_active: initialData?.is_active ?? true,
  });

  const update = (field: string, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.doctor_id) return setError("Doctor select karna zaroori hai.");
    if (!form.clinic_name) return setError("Clinic ka naam likhna zaroori hai.");
    if (form.start_time >= form.end_time) return setError("End time, start time se baad honi chahiye.");

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("doctor_id", form.doctor_id);
      formData.append("clinic_name", form.clinic_name);
      formData.append("address", form.address);
      formData.append("day_of_week", form.day_of_week.toString());
      formData.append("start_time", form.start_time);
      formData.append("end_time", form.end_time);
      formData.append("slot_type", form.slot_type);
      formData.append("is_active", form.is_active.toString());

      let res;
      if (mode === "create") {
        res = await createSchedule(formData);
      } else {
        res = await updateSchedule(initialData.id, formData);
      }

      if (res?.error) {
        if (res.error.includes("unique_schedule")) {
          setError("Is doctor ka is clinic mein is din aur waqt ka schedule pehle se mojood hai.");
        } else {
          setError(res.error);
        }
        setLoading(false);
      } else {
        setSuccess(true);
        setTimeout(() => router.push("/admin/schedules"), 2000);
      }
    } catch {
      setError("Kuch masla hua. Dobara try karein.");
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Is schedule ko delete karna chahte hain?")) return;
    setLoading(true);
    try {
      const res = await deleteSchedule(initialData.id);
      if (res?.error) {
        setError(res.error);
        setLoading(false);
      } else {
        router.push("/admin/schedules");
      }
    } catch {
      setError("Kuch masla hua delete karne mein.");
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
          {mode === "create" ? "Schedule add ho gaya!" : "Schedule update ho gaya!"}
        </h3>
        <p className="text-gray-400 text-sm">List par wapas ja rahe hain...</p>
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
          Doctor & Clinic Details
        </h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Doctor <span className="text-red-500">*</span>
          </label>
          <select value={form.doctor_id} onChange={(e) => update("doctor_id", e.target.value)}
            className="input-base" disabled={loading || !isSuperAdmin}>
            {doctors.length === 0 ? (
              <option value="">— Pehle doctor add karein —</option>
            ) : (
              doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.full_name} ({d.specialty})</option>
              ))
            )}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Clinic Name <span className="text-red-500">*</span>
          </label>
          <input type="text" value={form.clinic_name} onChange={(e) => update("clinic_name", e.target.value)}
            placeholder="Jaise: Al-Shifa Clinic" className="input-base" disabled={loading} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Full Address
          </label>
          <input type="text" value={form.address} onChange={(e) => update("address", e.target.value)}
            placeholder="Clinic ka poora pata" className="input-base" disabled={loading} />
        </div>
      </div>

      {/* Day & Time */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide border-b border-gray-100 pb-2">
          Din aur Waqt
        </h2>

        {/* Day selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Din <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((day) => (
              <button
                key={day} type="button"
                onClick={() => update("day_of_week", day)}
                className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                  form.day_of_week === day
                    ? "bg-[#1A6B3C] text-white border-[#1A6B3C]"
                    : "bg-white text-gray-600 border-gray-200 hover:border-[#1A6B3C]"
                }`}
                disabled={loading}
              >
                {DAY_NAMES[day].short}
              </button>
            ))}
          </div>
        </div>

        {/* Time */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Shuru (Start) <span className="text-red-500">*</span>
            </label>
            <input type="time" value={form.start_time}
              onChange={(e) => update("start_time", e.target.value)}
              className="input-base" disabled={loading} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Khatam (End) <span className="text-red-500">*</span>
            </label>
            <input type="time" value={form.end_time}
              onChange={(e) => update("end_time", e.target.value)}
              className="input-base" disabled={loading} />
          </div>
        </div>

        {/* Slot Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Slot Type</label>
          <div className="flex gap-2">
            {SLOT_TYPES.map((type) => (
              <button key={type} type="button"
                onClick={() => update("slot_type", type)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all capitalize ${
                  form.slot_type === type
                    ? "bg-[#1A6B3C] text-white border-[#1A6B3C]"
                    : "bg-white text-gray-600 border-gray-200 hover:border-[#1A6B3C]"
                }`}
                disabled={loading}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active toggle */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide border-b border-gray-100 pb-2 mb-4">Settings</h2>
        <label className="flex items-center gap-3 cursor-pointer w-fit">
          <div onClick={() => update("is_active", !form.is_active)}
            className={`w-11 h-6 rounded-full transition-all duration-200 flex items-center px-0.5 cursor-pointer ${form.is_active ? "bg-[#1A6B3C]" : "bg-gray-300"}`}>
            <div className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${form.is_active ? "translate-x-5" : "translate-x-0"}`} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Active Schedule</p>
            <p className="text-xs text-gray-400">Off karne se schedule public par nahi dikhega</p>
          </div>
        </label>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between gap-3">
        <a href="/admin/schedules" className="btn-secondary text-sm">Cancel</a>
        <div className="flex items-center gap-3">
          {mode === "edit" && (
            <button type="button" onClick={handleDelete} disabled={loading}
              className="px-4 py-2.5 text-sm font-medium text-red-600 border-2 border-red-200 rounded-lg hover:bg-red-50 transition-all">
              Delete Karein
            </button>
          )}
          <button id="schedule-form-submit" type="submit" disabled={loading} className="btn-primary text-sm px-6">
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Save ho raha hai...
              </span>
            ) : mode === "create" ? "Schedule Add Karein" : "Changes Save Karein"}
          </button>
        </div>
      </div>
    </form>
  );
}
