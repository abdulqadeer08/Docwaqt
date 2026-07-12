import { Search, MapPin, Building2 } from "lucide-react";

export default function HospitalsLoading() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-16">
      {/* ── Search Header Skeleton ── */}
      <div className="bg-white border-b border-[#E2E8F0] pt-[68px]">
        <div className="container-custom py-8">
          <div className="h-8 w-64 bg-gray-200 rounded animate-pulse mb-5"></div>

          {/* Search Form Skeleton */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
            <div className="flex flex-col md:flex-row h-16 bg-gray-50 animate-pulse">
              <div className="flex-1 border-b md:border-b-0 md:border-r border-[#E2E8F0]"></div>
              <div className="md:w-44 border-b md:border-b-0 md:border-r border-[#E2E8F0]"></div>
              <div className="w-full md:w-32 bg-gray-200"></div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Results Skeleton ── */}
      <div className="container-custom py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-5 bg-white border border-[#E2E8F0] animate-pulse block">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gray-200 flex items-center justify-center flex-shrink-0" />
                <div className="flex-1 min-w-0 py-1">
                  <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="space-y-2 mt-3">
                    <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F1F5F9] flex items-center justify-between">
                <div className="h-3 bg-gray-200 rounded w-24"></div>
                <div className="h-3 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
