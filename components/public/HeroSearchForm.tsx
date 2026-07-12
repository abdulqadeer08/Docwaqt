"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin } from "lucide-react";

export function HeroSearchForm({ quickCities }: { quickCities: string[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.append("q", q.trim());
    if (city) params.append("city", city);
    
    router.push(`/search?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
      <div className="flex-1 relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Doctor name, specialty..."
          className="w-full pl-11 pr-4 py-3 text-[#0F172A] rounded-xl focus:outline-none
                     focus:ring-2 focus:ring-[#0F5C34]/20 text-sm placeholder:text-[#94A3B8]"
        />
      </div>
      <div className="relative flex-shrink-0">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="pl-9 pr-7 py-3 text-[#334155] bg-[#F8FAFC] rounded-xl text-sm
                     focus:outline-none focus:ring-2 focus:ring-[#0F5C34]/20 appearance-none
                     cursor-pointer min-w-[150px] border border-[#E2E8F0]"
        >
          <option value="">All Cities</option>
          {quickCities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="btn-primary py-3 px-6 text-sm whitespace-nowrap rounded-xl"
      >
        Search
      </button>
    </form>
  );
}
