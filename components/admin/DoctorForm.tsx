"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createDoctor, updateDoctor, deleteDoctor } from "@/app/admin/actions";
import { SPECIALTIES } from "@/types";

interface City {
  id: string;
  name_en: string;
}

interface DoctorFormProps {
  cities: City[];
  mode: "create" | "edit";
  initialData?: any;
  isSuperAdmin?: boolean;
}

const LANGUAGES = ["Urdu", "English", "Punjabi", "Sindhi", "Pashto", "Balochi"];

export function DoctorForm({ cities, mode, initialData, isSuperAdmin = true }: DoctorFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form state
  const [form, setForm] = useState({
    full_name: initialData?.full_name ?? "",
    specialty: initialData?.specialty ?? SPECIALTIES[0],
    experience_years: initialData?.experience_years?.toString() ?? "",
    pmdc_number: initialData?.pmdc_number ?? "",
    city_id: initialData?.city_id ?? (cities[0]?.id ?? ""),
    photo_url: initialData?.photo_url ?? "",
    is_verified: initialData?.is_verified ?? false,
    qualifications: (initialData?.qualifications ?? []) as string[],
    languages: (initialData?.languages ?? ["Urdu", "English"]) as string[],
  });

  const [qualInput, setQualInput] = useState("");
  const [customCityName, setCustomCityName] = useState("");

  const update = (field: string, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const toggleLanguage = (lang: string) => {
    setForm((prev) => ({
      ...prev,
      languages: prev.languages.includes(lang)
        ? prev.languages.filter((l) => l !== lang)
        : [...prev.languages, lang],
    }));
  };

  const addQualification = () => {
    const val = qualInput.trim();
    if (val && !form.qualifications.includes(val)) {
      update("qualifications", [...form.qualifications, val]);
      setQualInput("");
    }
  };

  const removeQualification = (q: string) =>
    update("qualifications", form.qualifications.filter((x) => x !== q));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!form.full_name.trim()) return setError("Doctor name is required.");
    if (!form.city_id) return setError("City selection is required.");
    if (form.city_id === "other" && !customCityName.trim()) {
      return setError("Please enter your custom city name.");
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("full_name", form.full_name.trim());
      formData.append("specialty", form.specialty);
      formData.append("city_id", form.city_id);
      if (form.city_id === "other") {
        formData.append("custom_city_name", customCityName.trim());
      }
      if (form.experience_years) formData.append("experience_years", form.experience_years);
      if (form.pmdc_number) formData.append("pmdc_number", form.pmdc_number.trim());
      if (form.photo_url) formData.append("photo_url", form.photo_url.trim());
      formData.append("is_verified", form.is_verified.toString());
      form.qualifications.forEach(q => formData.append("qualifications[]", q));
      form.languages.forEach(l => formData.append("languages[]", l));

      let res;
      if (mode === "create") {
        res = await createDoctor(formData);
      } else {
        res = await updateDoctor(initialData.id, formData);
      }

      if (res?.error) {
        setError(res.error);
        setLoading(false);
      } else if (res?.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push(isSuperAdmin ? "/admin/doctors" : "/admin/dashboard");
          router.refresh();
        }, 1500);
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${form.full_name}"? This cannot be undone.`)) return;
    setLoading(true);
    try {
      const res = await deleteDoctor(initialData.id);
      if (res?.error) {
        setError(res.error);
        setLoading(false);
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
          {mode === "create" ? "Doctor added successfully!" : "Doctor updated successfully!"}
        </h3>
        <p className="text-gray-400 text-sm">Returning to the list...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      {/* Section 1: Basic Info */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide border-b border-gray-100 pb-2 flex justify-between items-center">
          <span>Basic Information</span>
          {initialData?.request_message && (
            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded font-medium">Message from doctor available</span>
          )}
        </h2>

        {/* Doctor Message */}
        {initialData?.request_message && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
            <h3 className="text-sm font-semibold text-amber-800 mb-1">Doctor's Request Message:</h3>
            <p className="text-sm text-amber-700 italic">&quot;{initialData.request_message}&quot;</p>
          </div>
        )}

        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.full_name}
            onChange={(e) => update("full_name", e.target.value)}
            placeholder="Dr. Ahmed Ali"
            className="input-base"
            disabled={loading}
          />
        </div>

        {/* Specialty + City */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Specialty <span className="text-red-500">*</span>
            </label>
            <select
              value={form.specialty}
              onChange={(e) => update("specialty", e.target.value)}
              className="input-base"
              disabled={loading}
            >
              {SPECIALTIES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              City <span className="text-red-500">*</span>
            </label>
            <select
              value={form.city_id}
              onChange={(e) => update("city_id", e.target.value)}
              className="input-base"
              disabled={loading}
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id}>{c.name_en}</option>
              ))}
              <option value="other">➕ Add Other City (شہر کا نام یہاں لکھیں)</option>
            </select>
            {form.city_id === "other" && (
              <div className="mt-2">
                <input
                  type="text"
                  required
                  value={customCityName}
                  onChange={(e) => setCustomCityName(e.target.value)}
                  placeholder="Enter custom city name (e.g. Skardu, Hunza)"
                  className="input-base text-sm"
                  disabled={loading}
                />
              </div>
            )}
          </div>
        </div>

        {/* Experience + PMDC */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Experience (Years)
            </label>
            <input
              type="number"
              min="0"
              max="60"
              value={form.experience_years}
              onChange={(e) => update("experience_years", e.target.value)}
              placeholder="10"
              className="input-base"
              disabled={loading}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              PMDC Number
            </label>
            <input
              type="text"
              value={form.pmdc_number}
              onChange={(e) => update("pmdc_number", e.target.value.toUpperCase())}
              placeholder="PM-12345"
              className="input-base"
              disabled={loading}
            />
          </div>
        </div>

        {/* Photo URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Photo URL (optional)
          </label>
          <input
            type="url"
            value={form.photo_url}
            onChange={(e) => update("photo_url", e.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="input-base"
            disabled={loading}
          />
        </div>
      </div>

      {/* Section 2: Qualifications */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide border-b border-gray-100 pb-2">
          Qualifications
        </h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={qualInput}
            onChange={(e) => setQualInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); addQualification(); }
            }}
            placeholder="MBBS, FCPS, MD... Press Enter to add"
            className="input-base flex-1"
            disabled={loading}
          />
          <button
            type="button"
            onClick={addQualification}
            className="btn-secondary px-4 text-sm"
            disabled={loading}
          >
            Add
          </button>
        </div>
        {form.qualifications.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {form.qualifications.map((q) => (
              <span
                key={q}
                className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium px-3 py-1 rounded-full"
              >
                {q}
                <button
                  type="button"
                  onClick={() => removeQualification(q)}
                  className="hover:text-red-500 transition-colors"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Section 3: Languages */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide border-b border-gray-100 pb-2">
          Languages
        </h2>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => toggleLanguage(lang)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-150 ${
                form.languages.includes(lang)
                  ? "bg-[#1A6B3C] text-white border-[#1A6B3C]"
                  : "bg-white text-gray-600 border-gray-200 hover:border-[#1A6B3C] hover:text-[#1A6B3C]"
              }`}
              disabled={loading}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Section 4: Settings (Super Admin Only) */}
      {isSuperAdmin && (
        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide border-b border-gray-100 pb-2 mb-4">
            Settings
          </h2>
          <label className="flex items-center gap-3 cursor-pointer group w-fit">
            <div
              onClick={() => update("is_verified", !form.is_verified)}
              className={`w-11 h-6 rounded-full transition-all duration-200 flex items-center px-0.5 cursor-pointer ${
                form.is_verified ? "bg-[#1A6B3C]" : "bg-gray-300"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${
                  form.is_verified ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Verified Doctor</p>
              <p className="text-xs text-gray-400">
                Verified badge will be shown on the public profile
              </p>
            </div>
          </label>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center gap-3 justify-between">
        <a
          href={isSuperAdmin ? "/admin/doctors" : "/admin/dashboard"}
          className="btn-secondary text-sm"
        >
          Cancel
        </a>
        <div className="flex items-center gap-3">
          {mode === "edit" && isSuperAdmin && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="px-4 py-2.5 text-sm font-medium text-red-600 border-2 border-red-200 rounded-lg hover:bg-red-50 transition-all duration-150"
            >
              Delete
            </button>
          )}
          <button
            id="doctor-form-submit"
            type="submit"
            disabled={loading}
            className="btn-primary text-sm px-6"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Saving...
              </span>
            ) : mode === "create" ? (
              "Add Doctor"
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
