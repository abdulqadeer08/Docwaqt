import { Search, MapPin, Clock } from "lucide-react";

export default function SearchLoading() {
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
              <div className="md:w-52 border-b md:border-b-0 md:border-r border-[#E2E8F0]"></div>
              <div className="w-full md:w-32 bg-gray-200"></div>
            </div>
            <div className="px-4 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] h-12 animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* ── Results Skeleton ── */}
      <div className="container-custom py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="doctor-card block animate-pulse">
              <div className="flex gap-4">
                {/* Avatar Skeleton */}
                <div className="w-[70px] h-[70px] rounded-full bg-gray-200 flex-shrink-0" />

                {/* Info Skeleton */}
                <div className="flex-1 space-y-3 py-1">
                  <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="space-y-2 mt-2">
                    <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[#F1F5F9] flex items-center justify-between">
                <div className="h-3 bg-gray-200 rounded w-16"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
