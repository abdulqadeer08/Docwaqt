"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Stethoscope, Clock } from "lucide-react";
import Link from "next/link";
import { SPECIALTIES } from "@/types";

interface SearchPageFormProps {
  initialQ: string;
  initialCity: string;
  initialSpecialty: string;
  initialAvailableNow: boolean;
  hasFilters: boolean;
  citiesList: any[];
}

export function SearchPageForm({
  initialQ,
  initialCity,
  initialSpecialty,
  initialAvailableNow,
  hasFilters,
  citiesList,
}: SearchPageFormProps) {
  const router = useRouter();
  
  const [q, setQ] = useState(initialQ);
  const [city, setCity] = useState(initialCity);
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [availableNow, setAvailableNow] = useState(initialAvailableNow);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const params = new URLSearchParams();
    if (q.trim()) params.append("q", q.trim());
    if (city) params.append("city", city);
    if (specialty) params.append("specialty", specialty);
    if (availableNow) params.append("available_now", "true");

    router.push(`/search?${params.toString()}`);
  };

  // We can also trigger search immediately on toggle switch change
  const handleToggleAvailable = (checked: boolean) => {
    setAvailableNow(checked);
    
    // Auto submit form on toggle
    const params = new URLSearchParams();
    if (q.trim()) params.append("q", q.trim());
    if (city) params.append("city", city);
    if (specialty) params.append("specialty", specialty);
    if (checked) params.append("available_now", "true");

    router.push(`/search?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSearch}>
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {/* Doctor search */}
          <div className="flex-1 relative border-b md:border-b-0 md:border-r border-[#E2E8F0]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Doctor name or specialty..."
              className="w-full pl-12 pr-4 py-4 text-[#0F172A] text-sm focus:outline-none
                         placeholder:text-[#94A3B8] bg-transparent"
            />
          </div>

          {/* City */}
          <div className="relative border-b md:border-b-0 md:border-r border-[#E2E8F0] md:w-44">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full pl-10 pr-8 py-4 text-[#334155] text-sm bg-transparent
                         focus:outline-none appearance-none cursor-pointer"
            >
              <option value="">All Cities</option>
              {citiesList?.map((c) => (
                <option key={c.name_en} value={c.name_en}>
                  {c.name_en}
                </option>
              ))}
            </select>
          </div>

          {/* Specialty */}
          <div className="relative border-b md:border-b-0 md:border-r border-[#E2E8F0] md:w-52">
            <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full pl-10 pr-8 py-4 text-[#334155] text-sm bg-transparent
                         focus:outline-none appearance-none cursor-pointer"
            >
              <option value="">All Specialties</option>
              {SPECIALTIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Submit */}
          <div className="p-2 flex-shrink-0">
            <button
              type="submit"
              className="btn-primary w-full md:w-auto px-7 py-3 h-full rounded-xl"
            >
              <Search className="w-4 h-4" />
              Search
            </button>
          </div>
        </div>

        {/* Available Now toggle */}
        <div className="px-4 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center gap-3">
          <label className="flex items-center gap-2.5 cursor-pointer group w-fit">
            <div className="relative">
              <input
                type="checkbox"
                checked={availableNow}
                onChange={(e) => handleToggleAvailable(e.target.checked)}
                className="sr-only peer"
              />
              <div
                className="w-9 h-5 bg-[#E2E8F0] peer-checked:bg-[#0F5C34] rounded-full transition-colors
                           peer-focus:ring-2 peer-focus:ring-[#0F5C34]/25"
              />
              <div
                className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow
                           peer-checked:translate-x-4 transition-transform"
              />
            </div>
            <span className="flex items-center gap-1.5 text-sm font-medium text-[#334155]">
              <Clock className="w-4 h-4 text-emerald-500" />
              Available Now
            </span>
          </label>

          {hasFilters && (
            <Link
              href="/search"
              onClick={() => {
                setQ("");
                setCity("");
                setSpecialty("");
                setAvailableNow(false);
              }}
              className="ml-auto text-xs text-[#64748B] hover:text-[#0F5C34] font-medium
                         flex items-center gap-1 transition-colors"
            >
              Clear filters ×
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}
