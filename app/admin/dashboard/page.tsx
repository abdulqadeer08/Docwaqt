import React, { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

// ── Stats fetch karna (server side) ─────────────────────────────────────────
async function getDashboardStats(session: any) {
  const supabase = await createClient();

  if (session.role === "super_admin") {
    // Run ALL queries in parallel — counts + data fetches at the same time
    const [
      { count: doctorsCount },
      { count: schedulesCount },
      { count: pendingReviewsCount },
      { count: totalReviewsCount },
      { data: latestDoctors },
      { data: pendingReviews },
    ] = await Promise.all([
      supabase.from("doctors").select("*", { count: "exact", head: true }),
      supabase.from("doctor_schedules").select("*", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("reviews").select("*", { count: "exact", head: true }).eq("is_approved", false),
      supabase.from("reviews").select("*", { count: "exact", head: true }),
      supabase.from("doctors")
        .select("id, full_name, specialty, is_verified, avg_rating, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase.from("reviews")
        .select("id, rating, comment, created_at, doctor:doctors(full_name)")
        .eq("is_approved", false)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    return {
      doctorsCount: doctorsCount ?? 0,
      schedulesCount: schedulesCount ?? 0,
      pendingReviewsCount: pendingReviewsCount ?? 0,
      totalReviewsCount: totalReviewsCount ?? 0,
      latestDoctors: latestDoctors ?? [],
      pendingReviews: pendingReviews ?? [],
      avgRating: 0,
    };
  } else {
    // doctor_admin stats
    const { data: doctorData } = await supabase
      .from("doctors")
      .select("id, avg_rating")
      .eq("user_id", session.id)
      .single();

    if (!doctorData) {
      return {
        doctorsCount: 0,
        schedulesCount: 0,
        pendingReviewsCount: 0,
        totalReviewsCount: 0,
        latestDoctors: [],
        pendingReviews: [],
        avgRating: 0,
      };
    }

    const [
      { count: schedulesCount },
      { count: totalReviewsCount },
    ] = await Promise.all([
      supabase.from("doctor_schedules").select("*", { count: "exact", head: true }).eq("doctor_id", doctorData.id),
      supabase.from("reviews").select("*", { count: "exact", head: true }).eq("doctor_id", doctorData.id),
    ]);

    const { data: latestReviews } = await supabase
      .from("reviews")
      .select("id, rating, comment, created_at, is_approved")
      .eq("doctor_id", doctorData.id)
      .order("created_at", { ascending: false })
      .limit(5);

    return {
      doctorsCount: 0,
      schedulesCount: schedulesCount ?? 0,
      pendingReviewsCount: 0,
      totalReviewsCount: totalReviewsCount ?? 0,
      latestDoctors: [],
      pendingReviews: latestReviews ?? [],
      avgRating: doctorData.avg_rating ?? 0,
    };
  }
}

// ── Stat Card Component ───────────────────────────────────────────────────────
function StatCard({
  title,
  value,
  icon,
  gradientFrom,
  gradientTo,
  href,
  badge,
  delay
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  gradientFrom: string;
  gradientTo: string;
  href: string;
  badge?: string;
  delay: string;
}) {
  return (
    <a
      href={href}
      className={`relative overflow-hidden bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 group block animate-fade-in-up ${delay}`}
    >
      {/* Background Blob */}
      <div className={`absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br ${gradientFrom} ${gradientTo} rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-300`} />
      
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wider">{title}</p>
          <p className="text-4xl font-extrabold text-gray-900 group-hover:text-[#1A6B3C] transition-colors duration-300 tracking-tight">{value.toLocaleString()}</p>
          {badge && (
            <span className="inline-flex items-center mt-3 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full shadow-sm">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mr-1.5 animate-pulse" />
              {badge}
            </span>
          )}
        </div>
        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradientFrom} ${gradientTo} flex items-center justify-center text-white shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
          {icon}
        </div>
      </div>
    </a>
  );
}

// ── Main Dashboard Page ───────────────────────────────────────────────────────
export default async function AdminDashboardPage() {
  const session = await getSession();
  const stats = await getDashboardStats(session);

  const greetingName = session?.email?.split("@")[0] ?? "Admin";
  const isSuperAdmin = session?.role === "super_admin";

  return (
    <div className="space-y-10 max-w-7xl mx-auto">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-fade-in-up relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1A6B3C] to-emerald-400">{greetingName}</span>! 👋
          </h1>
          <p className="text-gray-500 mt-1.5 text-sm font-medium">
            {isSuperAdmin
              ? "Here's what's happening on DoctorWaqt today."
              : "Here's an overview of your schedules and reviews."}
          </p>
        </div>
        <div className="relative z-10 hidden md:flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-sm font-semibold text-gray-600">
            {new Date().toLocaleDateString("en-PK", {
              weekday: "short",
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* ── Stats Cards ── */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${isSuperAdmin ? "xl:grid-cols-3" : "xl:grid-cols-3"} gap-6`}>
        {isSuperAdmin && (
          <StatCard
            title="Total Doctors"
            value={stats.doctorsCount}
            href="/admin/doctors"
            gradientFrom="from-emerald-400"
            gradientTo="to-emerald-600"
            delay="animation-delay-100"
            icon={
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            }
          />
        )}
        <StatCard
          title={isSuperAdmin ? "Active Schedules" : "My Schedules"}
          value={stats.schedulesCount}
          href="/admin/schedules"
          gradientFrom="from-violet-400"
          gradientTo="to-violet-600"
          delay="animation-delay-200"
          icon={
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        {isSuperAdmin ? (
          <StatCard
            title="Pending Reviews"
            value={stats.pendingReviewsCount}
            href="/admin/reviews"
            gradientFrom="from-amber-400"
            gradientTo="to-orange-500"
            delay="animation-delay-300"
            badge={stats.pendingReviewsCount > 0 ? `${stats.pendingReviewsCount} awaiting approval` : undefined}
            icon={
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            }
          />
        ) : (
          <StatCard
            title="Total Reviews"
            value={stats.totalReviewsCount}
            href="/admin/reviews"
            gradientFrom="from-amber-400"
            gradientTo="to-orange-500"
            delay="animation-delay-300"
            icon={
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            }
          />
        )}
        {!isSuperAdmin && (
          <StatCard
            title="Avg Rating"
            value={stats.avgRating}
            href="/admin/reviews"
            gradientFrom="from-emerald-400"
            gradientTo="to-emerald-600"
            delay="animation-delay-100"
            icon={
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            }
          />
        )}
      </div>

      {/* ── Two Column: Recent Doctors + Pending Reviews ── */}
      <div className={`grid grid-cols-1 ${isSuperAdmin ? "lg:grid-cols-2" : "lg:grid-cols-1"} gap-6 animate-fade-in-up animation-delay-400`}>

        {/* Recent Doctors (Only Super Admin) */}
        {isSuperAdmin && (
          <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 tracking-tight">Recently Added Doctors</h2>
                <p className="text-xs text-gray-500 mt-1">The newest members on DoctorWaqt</p>
              </div>
              <a
                href="/admin/doctors"
                className="text-xs font-bold text-[#1A6B3C] bg-emerald-50 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors"
              >
                View all →
              </a>
            </div>
            {stats.latestDoctors.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <p className="text-gray-400 text-sm font-medium">No doctors available yet</p>
                <a href="/admin/doctors/new" className="btn-primary text-sm mt-4 inline-flex shadow-md">
                  Add First Doctor
                </a>
              </div>
            ) : (
              <div className="space-y-4">
                {stats.latestDoctors.map((doctor: any) => (
                  <div
                    key={doctor.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-100 hover:border-[#1A6B3C]/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1A6B3C] to-emerald-500 flex items-center justify-center text-white text-lg font-bold flex-shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                        {doctor.full_name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900 group-hover:text-[#1A6B3C] transition-colors">{doctor.full_name}</p>
                        <p className="text-xs font-medium text-gray-500 mt-0.5">{doctor.specialty}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {doctor.is_verified ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                          VERIFIED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">
                          PENDING
                        </span>
                      )}
                      <span className="text-xs text-amber-500 font-bold bg-amber-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                        {doctor.avg_rating}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reviews (Pending for Super Admin, All for Doctor) */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm hover:shadow-lg transition-shadow duration-300 relative overflow-hidden">
          <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-amber-100 rounded-full blur-3xl opacity-50" />
          <div className="relative z-10 flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 tracking-tight">
                {isSuperAdmin ? "Reviews requiring attention" : "Recent Reviews"}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {isSuperAdmin ? "Approve or reject patient feedback" : "What patients are saying about you"}
              </p>
            </div>
            <a
              href="/admin/reviews"
              className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors flex-shrink-0"
            >
              View all →
            </a>
          </div>
          {stats.pendingReviews.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200 relative z-10">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4 shadow-inner">
                <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-gray-900 font-bold mb-1">
                {isSuperAdmin ? "You're all caught up! 🎉" : "No reviews yet."}
              </p>
              <p className="text-gray-400 text-sm">
                {isSuperAdmin ? "No pending reviews await your approval." : "Waiting for patients to leave a review."}
              </p>
            </div>
          ) : (
            <div className="space-y-4 relative z-10">
              {stats.pendingReviews.map((review: any) => (
                <div
                  key={review.id}
                  className="p-5 rounded-2xl bg-white border border-amber-100 shadow-sm hover:shadow-md hover:border-amber-300 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        {isSuperAdmin ? (review.doctor as any)?.full_name ?? "Unknown Doctor" : (review.is_approved ? "Approved Review" : "Pending Approval")}
                      </p>
                      <div className="flex text-amber-400 mt-1">
                        {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                      </div>
                    </div>
                    {isSuperAdmin && (
                      <a
                        href="/admin/reviews"
                        className="text-[10px] font-bold text-white bg-amber-500 px-3 py-1.5 rounded-full hover:bg-amber-600 transition-colors shadow-sm"
                      >
                        REVIEW NOW
                      </a>
                    )}
                  </div>
                  {review.comment && (
                    <p className="text-sm text-gray-600 leading-relaxed bg-gray-50/80 p-3 rounded-xl border border-gray-100">
                      "{review.comment}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm animate-fade-in-up animation-delay-500">
        <h2 className="text-lg font-bold text-gray-900 mb-6 tracking-tight">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {isSuperAdmin && (
            <a
              href="/admin/doctors/new"
              className="group flex flex-col items-center justify-center gap-3 p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-100 hover:border-emerald-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-2xl group-hover:scale-110 group-hover:rotate-6 transition-transform">
                👨‍⚕️
              </div>
              <span className="text-sm font-bold text-emerald-800">Add Doctor</span>
            </a>
          )}
          {!isSuperAdmin && (
            <a
              href="/admin/profile"
              className="group flex flex-col items-center justify-center gap-3 p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-100 hover:border-emerald-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-2xl group-hover:scale-110 group-hover:rotate-6 transition-transform">
                👨‍⚕️
              </div>
              <span className="text-sm font-bold text-emerald-800">My Profile</span>
            </a>
          )}
          <a
            href="/admin/schedules/new"
            className="group flex flex-col items-center justify-center gap-3 p-6 rounded-2xl bg-gradient-to-br from-violet-50 to-violet-100/50 border border-violet-100 hover:border-violet-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
          >
            <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-2xl group-hover:scale-110 group-hover:-rotate-6 transition-transform">
              📅
            </div>
            <span className="text-sm font-bold text-violet-800">Add Schedule</span>
          </a>
          <a
            href="/admin/reviews"
            className="group flex flex-col items-center justify-center gap-3 p-6 rounded-2xl bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-100 hover:border-amber-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
          >
            <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-2xl group-hover:scale-110 group-hover:rotate-12 transition-transform">
              ⭐
            </div>
            <span className="text-sm font-bold text-amber-800">
              {isSuperAdmin ? "Approve Reviews" : "My Reviews"}
            </span>
          </a>
          <a
            href="/search"
            className="group flex flex-col items-center justify-center gap-3 p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-100 hover:border-blue-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
          >
            <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
              🔍
            </div>
            <span className="text-sm font-bold text-blue-800">Search System</span>
          </a>
        </div>
      </div>
    </div>
  );
}
