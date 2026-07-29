"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin, Search, Star, Clock, Filter, ArrowRight, Stethoscope } from "lucide-react";
import { SearchPageForm } from "@/components/public/SearchPageForm";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";

interface SearchPageClientProps {
  doctors: any[];
  error: any;
  citiesList: any[];
  q: string;
  city: string;
  specialty: string;
  available_now: boolean;
  hasFilters: boolean;
}

export function SearchPageClient({
  doctors,
  error,
  citiesList,
  q,
  city,
  specialty,
  available_now,
  hasFilters,
}: SearchPageClientProps) {
  const { language } = useAuthStore();
  const isUr = language === "ur";

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-16">
      {/* ── Search Header ── */}
      <div className="bg-white border-b border-[#E2E8F0] pt-[68px]">
        <div className="container-custom py-8">
          <h1 className={cn("text-2xl font-bold text-[#0F172A] mb-5", isUr && "font-urdu text-right")}>
            {hasFilters ? (
              <>
                {doctors?.length || 0}{" "}
                <span className="gradient-text">
                  {isUr ? "ڈاکٹرز ملے" : ((doctors?.length || 0) === 1 ? "Doctor" : "Doctors")}
                </span>
                {!isUr && " Found"}
                {q && (
                  <span className={cn("text-[#64748B] font-normal text-lg", isUr && "font-urdu")}>
                    {isUr ? ` "${q}" کے لئے` : ` for "${q}"`}
                  </span>
                )}
              </>
            ) : (
              <>
                {isUr ? "اپنا " : "Find Your "}
                <span className="gradient-text">{isUr ? "بہترین ڈاکٹر" : "Perfect Doctor"}</span>
                {isUr ? " تلاش کریں" : ""}
              </>
            )}
          </h1>

          {/* Helper text for new users */}
          {!hasFilters && (
            <p className={cn("text-[#64748B] text-sm mb-5", isUr && "font-urdu text-base text-right")}>
              {isUr 
                ? "نیچے سرچ بار استعمال کریں — نام، بیماری، یا شہر سے تلاش کریں" 
                : "Use the search bar below — search by name, specialty, or city"}
            </p>
          )}

          {/* Search Form */}
          <SearchPageForm 
            initialQ={q}
            initialCity={city}
            initialSpecialty={specialty}
            initialAvailableNow={available_now}
            hasFilters={hasFilters}
            citiesList={citiesList || []}
          />

          {/* Active Search Chips */}
          {hasFilters && (
            <div className={cn("mt-5 flex flex-wrap gap-2 items-center", isUr && "flex-row-reverse")}>
              <span className={cn("text-xs font-semibold text-[#94A3B8] tracking-wider", isUr ? "font-urdu text-sm ml-1" : "uppercase mr-1")}>
                {isUr ? "لگے ہوئے فلٹرز:" : "Active Filters:"}
              </span>
              {q && (
                <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-blue-50 text-blue-700 border border-blue-100", isUr && "flex-row-reverse")}>
                  <Search className="w-3 h-3" />
                  {q}
                </span>
              )}
              {city && (
                <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-purple-50 text-purple-700 border border-purple-100", isUr && "flex-row-reverse")}>
                  <MapPin className="w-3 h-3" />
                  {city}
                </span>
              )}
              {specialty && (
                <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-indigo-50 text-indigo-700 border border-indigo-100", isUr && "flex-row-reverse")}>
                  <Stethoscope className="w-3 h-3" />
                  {specialty}
                </span>
              )}
              {available_now && (
                <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-emerald-50 text-emerald-700 border border-emerald-100", isUr && "flex-row-reverse font-urdu")}>
                  <Clock className="w-3 h-3" />
                  {isUr ? "ابھی دستیاب" : "Available Now"}
                </span>
              )}
              <Link
                href="/search"
                className={cn("text-xs text-[#64748B] hover:text-red-500 font-medium transition-colors underline underline-offset-2", isUr ? "font-urdu text-sm mr-2" : "ml-2")}
              >
                {isUr ? "سب ختم کریں" : "Clear All"}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ── Results ── */}
      <div className="container-custom py-8">
        {error ? (
          <div className="card p-10 text-center">
            <p className={cn("text-red-500 font-medium", isUr && "font-urdu text-lg")}>
              {isUr ? "ڈاکٹرز لوڈ کرنے میں مسئلہ ہے۔ براہ کرم دوبارہ کوشش کریں۔" : "Error loading doctors. Please try again."}
            </p>
          </div>
        ) : doctors?.length === 0 ? (
          <div className="card p-16 text-center flex flex-col items-center">
            <div className="w-32 h-32 mb-6 relative">
              <div className="absolute inset-0 bg-emerald-100 rounded-full opacity-50 blur-xl"></div>
              <div className="w-full h-full bg-white rounded-full border border-gray-100 shadow-sm flex items-center justify-center relative">
                <Search className="w-12 h-12 text-[#94A3B8]" />
                <div className="absolute top-0 right-0 w-8 h-8 bg-white rounded-full border border-gray-100 flex items-center justify-center shadow-sm">
                  <span className="text-[#0F5C34] text-lg font-bold">!</span>
                </div>
              </div>
            </div>
            <h2 className={cn("text-2xl font-bold text-[#0F172A] mb-3", isUr && "font-urdu")}>
              {isUr ? "کوئی ڈاکٹر نہیں ملا" : "No Doctors Found"}
            </h2>
            <p className={cn("text-[#64748B] mb-8 max-w-md", isUr && "font-urdu text-base")}>
              {isUr 
                ? "آپ کے فلٹرز کے مطابق کوئی ڈاکٹر نہیں ملا۔ براہ کرم اپنی تلاش تبدیل کریں یا فلٹرز کم کریں۔" 
                : "We couldn't find any doctors matching your current filters. Try adjusting your search criteria or removing some filters."}
            </p>
            <div className={cn("flex gap-4 justify-center flex-wrap", isUr && "flex-row-reverse")}>
              <Link href="/search" className={cn("btn-primary px-6 py-2.5", isUr && "font-urdu text-base")}>
                {isUr ? "تمام ڈاکٹرز دیکھیں" : "Browse All Doctors"}
              </Link>
              <Link href="/search?available_now=true" className={cn("btn-secondary px-6 py-2.5 flex items-center gap-2", isUr && "font-urdu text-base flex-row-reverse")}>
                <Clock className="w-4 h-4" />
                {isUr ? "ابھی دستیاب" : "Available Now"}
              </Link>
            </div>
          </div>
        ) : (
          <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5", isUr && "direction-rtl")}>
            {doctors?.map((doc: any) => {
              const approvedReviews = (doc.reviews as any[])?.filter((r: any) => r.is_approved) || [];
              const avgRating =
                approvedReviews.length > 0
                  ? (approvedReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / approvedReviews.length).toFixed(1)
                  : null;

              return (
                <Link
                  href={`/doctors/${doc.id}`}
                  key={doc.id}
                  className="doctor-card group block"
                >
                  <div className={cn("flex gap-4", isUr && "flex-row-reverse")}>
                    {/* Avatar */}
                    <div className="doctor-avatar-ring">
                      <div className="w-[70px] h-[70px] rounded-full overflow-hidden flex-shrink-0
                                      bg-gradient-to-br from-[#0F5C34]/10 to-[#0D9488]/10
                                      flex items-center justify-center border-2 border-white shadow-sm">
                        {doc.photo_url ? (
                          <div className="relative w-full h-full">
                            <Image
                              src={doc.photo_url}
                              alt={doc.full_name}
                              fill
                              className="object-cover"
                              sizes="70px"
                            />
                          </div>
                        ) : (
                          <span className="text-[#0F5C34] text-xl font-bold">
                            {doc.full_name.substring(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Info */}
                    <div className={cn("flex-1 min-w-0", isUr && "text-right")}>
                      <div className={cn("flex flex-wrap items-start justify-between gap-2 mb-1", isUr && "flex-row-reverse")}>
                        <h3 className={cn("font-bold text-[#0F172A] group-hover:text-[#0F5C34] transition-colors text-base flex flex-wrap items-center gap-1.5", isUr && "flex-row-reverse")}>
                          <span className="truncate">{doc.full_name}</span>
                          {doc.is_verified && (
                            <svg className="w-4 h-4 text-blue-500 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                            </svg>
                          )}
                          {available_now && (
                            <span className={cn("bg-emerald-100 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded-sm tracking-wider", isUr ? "font-urdu mr-1" : "uppercase ml-1")}>
                              {isUr ? "دستیاب" : "Available"}
                            </span>
                          )}
                        </h3>
                        {avgRating && (
                          <div className={cn("flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-full text-xs font-bold flex-shrink-0", isUr && "flex-row-reverse")}>
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {avgRating}
                          </div>
                        )}
                      </div>

                      <div className={cn("flex", isUr && "justify-end")}>
                        <span className={cn("badge badge-primary text-xs mb-2", isUr && "font-urdu text-sm")}>
                          {isUr ? doc.specialty : doc.specialty}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className={cn("flex items-center gap-2 text-xs text-[#64748B]", isUr && "flex-row-reverse")}>
                          <MapPin className="w-3.5 h-3.5 text-[#94A3B8]" />
                          <span className={cn("truncate", isUr && "font-urdu text-sm")}>
                            {(doc.city as any)?.name_en}
                          </span>
                        </div>
                        {doc.experience_years && (
                          <div className={cn("flex items-center gap-2 text-xs text-[#64748B]", isUr && "flex-row-reverse")}>
                            <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                            <span className={cn(isUr && "font-urdu text-sm")}>
                              {doc.experience_years} {isUr ? "سال کا تجربہ" : "Years Experience"}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className={cn("mt-4 pt-4 border-t border-[#F1F5F9] flex items-center justify-between", isUr && "flex-row-reverse")}>
                    <span className={cn("text-xs text-[#94A3B8] font-medium", isUr && "font-urdu text-sm")}>
                      {approvedReviews.length}{" "}
                      {isUr ? "آراء" : (approvedReviews.length === 1 ? "Review" : "Reviews")}
                    </span>
                    <span className={cn("text-sm font-semibold text-[#0F5C34] flex items-center gap-1 transition-all group-hover:gap-2", isUr && "font-urdu text-base flex-row-reverse")}>
                      {isUr ? "پروفائل دیکھیں" : "View Profile"}
                      {isUr ? (
                        <ArrowRight className="w-3.5 h-3.5 rotate-180 group-hover:-translate-x-1 transition-transform" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      )}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
