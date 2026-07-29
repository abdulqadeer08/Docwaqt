"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Stethoscope, Clock } from "lucide-react";
import Link from "next/link";
import { SPECIALTIES } from "@/types";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";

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
  const { language } = useAuthStore();
  const isUr = language === "ur";
  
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

  const handleToggleAvailable = (checked: boolean) => {
    setAvailableNow(checked);
    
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
        <div className={cn("flex flex-col md:flex-row", isUr && "flex-row-reverse")}>
          {/* Doctor search */}
          <div className={cn("flex-1 relative border-b md:border-b-0 border-[#E2E8F0]", isUr ? "md:border-l" : "md:border-r")}>
            <Search className={cn("absolute top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]", isUr ? "right-4" : "left-4")} />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={isUr ? "ڈاکٹر کا نام یا بیماری..." : "Doctor name or specialty..."}
              className={cn(
                "w-full py-4 text-[#0F172A] text-sm focus:outline-none placeholder:text-[#94A3B8] bg-transparent",
                isUr ? "pr-12 pl-4 text-right font-urdu text-base" : "pl-12 pr-4"
              )}
            />
          </div>

          {/* City */}
          <div className={cn("relative border-b md:border-b-0 border-[#E2E8F0] md:w-44", isUr ? "md:border-l" : "md:border-r")}>
            <MapPin className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none", isUr ? "right-4" : "left-4")} />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={cn(
                "w-full py-4 text-[#334155] text-sm bg-transparent focus:outline-none appearance-none cursor-pointer",
                isUr ? "pr-10 pl-8 text-right font-urdu text-base direction-rtl" : "pl-10 pr-8"
              )}
            >
              <option value="">{isUr ? "🏙 شہر منتخب کریں" : "🏙 Select City"}</option>
              {citiesList?.map((c) => (
                <option key={c.name_en} value={c.name_en}>
                  {c.name_en}
                </option>
              ))}
            </select>
          </div>

          {/* Specialty */}
          <div className={cn("relative border-b md:border-b-0 border-[#E2E8F0] md:w-52", isUr ? "md:border-l" : "md:border-r")}>
            <Stethoscope className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none", isUr ? "right-4" : "left-4")} />
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className={cn(
                "w-full py-4 text-[#334155] text-sm bg-transparent focus:outline-none appearance-none cursor-pointer",
                isUr ? "pr-10 pl-8 text-right font-urdu text-base direction-rtl" : "pl-10 pr-8"
              )}
            >
              <option value="">{isUr ? "🩺 بیماری منتخب کریں" : "🩺 Select Specialty"}</option>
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
              className={cn("btn-primary w-full md:w-auto px-7 py-3 h-full rounded-xl flex items-center justify-center gap-2", isUr && "flex-row-reverse font-urdu text-lg")}
            >
              <Search className="w-4 h-4" />
              {isUr ? "تلاش کریں" : "Search"}
            </button>
          </div>
        </div>

        {/* Available Now toggle */}
        <div className={cn("px-4 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center gap-3", isUr && "flex-row-reverse")}>
          <label className={cn("flex items-center gap-2.5 cursor-pointer group w-fit", isUr && "flex-row-reverse")}>
            <div className="relative">
              <input
                type="checkbox"
                checked={availableNow}
                onChange={(e) => handleToggleAvailable(e.target.checked)}
                className="sr-only peer"
              />
              <div
                className={cn("w-9 h-5 bg-[#E2E8F0] rounded-full transition-colors peer-focus:ring-2 peer-focus:ring-[#0F5C34]/25",
                  isUr ? "peer-checked:bg-[#0F5C34]" : "peer-checked:bg-[#0F5C34]"
                )}
              />
              <div
                className={cn("absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform", 
                  isUr 
                    ? (availableNow ? "right-0.5 -translate-x-4" : "right-0.5") 
                    : "left-0.5 peer-checked:translate-x-4"
                )}
              />
            </div>
            <span className={cn("flex items-center gap-1.5 text-sm font-medium text-[#334155]", isUr && "flex-row-reverse font-urdu text-base")}>
              <Clock className="w-4 h-4 text-emerald-500" />
              {isUr ? "ابھی دستیاب" : "Available Now"}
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
              className={cn("text-xs text-[#64748B] hover:text-[#0F5C34] font-medium flex items-center gap-1 transition-colors", 
                isUr ? "font-urdu text-sm mr-auto" : "ml-auto")}
            >
              {isUr ? "× فلٹرز ختم کریں" : "Clear filters ×"}
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}
