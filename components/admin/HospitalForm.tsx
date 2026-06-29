"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createHospital, updateHospital, deleteHospital } from "@/app/admin/actions";

interface City { id: string; name_en: string; }
interface HospitalFormProps {
  cities: City[];
  mode: "create" | "edit";
  initialData?: any;
}

export function HospitalForm({ cities, mode, initialData }: HospitalFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    city_id: initialData?.city_id ?? (cities[0]?.id ?? ""),
    address: initialData?.address ?? "",
    phone: initialData?.phone ?? "",
    latitude: initialData?.latitude?.toString() ?? "",
    longitude: initialData?.longitude?.toString() ?? "",
    is_verified: initialData?.is_verified ?? false,
  });

  const update = (field: string, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim()) return setError("Hospital ka naam zaroori hai.");
    if (!form.city_id) return setError("City select karna zaroori hai.");

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("city_id", form.city_id);
      formData.append("address", form.address.trim());
      formData.append("phone", form.phone.trim());
      if (form.latitude) formData.append("latitude", form.latitude);
      if (form.longitude) formData.append("longitude", form.longitude);
      formData.append("is_verified", form.is_verified.toString());

      let res;
      if (mode === "create") {
        res = await createHospital(formData);
      } else {
        res = await updateHospital(initialData.id, formData);
      }

      if (res?.error) {
        setError(res.error);
        setLoading(false);
      }
    } catch {
      setError("Kuch masla hua. Dobara try karein.");
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`"${form.name}" ko delete karna chahte hain?`)) return;
    setLoading(true);
    try {
      const res = await deleteHospital(initialData.id);
      if (res?.error) {
        setError(res.error);
        setLoading(false);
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
          {mode === "create" ? "Hospital add ho gaya!" : "Hospital update ho gaya!"}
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

      {/* Basic Info */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide border-b border-gray-100 pb-2">
          Basic Information
        </h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Hospital Naam <span className="text-red-500">*</span>
          </label>
          <input
            type="text" required value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Aga Khan University Hospital"
            className="input-base" disabled={loading}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              City <span className="text-red-500">*</span>
            </label>
            <select
              value={form.city_id} onChange={(e) => update("city_id", e.target.value)}
              className="input-base" disabled={loading}
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id}>{c.name_en}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
            <input
              type="tel" value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="+92 21 3486 1234"
              className="input-base" disabled={loading}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
          <textarea
            rows={2} value={form.address}
            onChange={(e) => update("address", e.target.value)}
            placeholder="Stadium Road, Karachi"
            className="input-base resize-none" disabled={loading}
          />
        </div>
      </div>

      {/* Location */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide border-b border-gray-100 pb-2">
          Location (GPS) — Optional
        </h2>
        <p className="text-xs text-gray-400">
          Google Maps se latitude/longitude copy karke yahan paste karein.
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Latitude</label>
            <input
              type="number" step="any" value={form.latitude}
              onChange={(e) => update("latitude", e.target.value)}
              placeholder="24.8607"
              className="input-base" disabled={loading}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Longitude</label>
            <input
              type="number" step="any" value={form.longitude}
              onChange={(e) => update("longitude", e.target.value)}
              placeholder="67.0011"
              className="input-base" disabled={loading}
            />
          </div>
        </div>
      </div>

      {/* Settings */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide border-b border-gray-100 pb-2 mb-4">
          Settings
        </h2>
        <label className="flex items-center gap-3 cursor-pointer w-fit">
          <div
            onClick={() => update("is_verified", !form.is_verified)}
            className={`w-11 h-6 rounded-full transition-all duration-200 flex items-center px-0.5 cursor-pointer ${form.is_verified ? "bg-[#1A6B3C]" : "bg-gray-300"}`}
          >
            <div className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${form.is_verified ? "translate-x-5" : "translate-x-0"}`} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Verified Hospital</p>
            <p className="text-xs text-gray-400">Verified badge public listing par dikhega</p>
          </div>
        </label>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between gap-3">
        <a href="/admin/hospitals" className="btn-secondary text-sm">Cancel</a>
        <div className="flex items-center gap-3">
          {mode === "edit" && (
            <button
              type="button" onClick={handleDelete} disabled={loading}
              className="px-4 py-2.5 text-sm font-medium text-red-600 border-2 border-red-200 rounded-lg hover:bg-red-50 transition-all"
            >
              Delete Karein
            </button>
          )}
          <button id="hospital-form-submit" type="submit" disabled={loading} className="btn-primary text-sm px-6">
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Save ho raha hai...
              </span>
            ) : mode === "create" ? "Hospital Add Karein" : "Changes Save Karein"}
          </button>
        </div>
      </div>
    </form>
  );
}
