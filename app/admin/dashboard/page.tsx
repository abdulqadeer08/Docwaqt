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
  color,
  href,
  badge,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  href: string;
  badge?: string;
}) {
  return (
    <a
      href={href}
      className="card p-6 hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200 group block"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
          {badge && (
            <span className="inline-flex items-center mt-2 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
              {badge}
            </span>
          )}
        </div>
        <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center group-hover:scale-110 transition-transform duration-200`}>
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
    <div className="space-y-8">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 animate-fade-in-up">
            Welcome, {greetingName}! 👋
          </h1>
          <p className="text-gray-500 mt-1 text-sm animate-fade-in-up-delay-1">
            {isSuperAdmin
              ? "DoctorWaqt Admin Dashboard — manage everything from here"
              : "Welcome to your Doctor Dashboard — manage your details and schedules here"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">
            {new Date().toLocaleDateString("en-PK", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* ── Stats Cards ── */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${isSuperAdmin ? "xl:grid-cols-3" : "xl:grid-cols-3"} gap-5`}>
        {isSuperAdmin && (
          <StatCard
            title="Total Doctors"
            value={stats.doctorsCount}
            href="/admin/doctors"
            color="bg-emerald-100"
            icon={
              <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            }
          />
        )}
        <StatCard
          title={isSuperAdmin ? "Active Schedules" : "My Schedules"}
          value={stats.schedulesCount}
          href="/admin/schedules"
          color="bg-violet-100"
          icon={
            <svg className="w-6 h-6 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        {isSuperAdmin ? (
          <StatCard
            title="Pending Reviews"
            value={stats.pendingReviewsCount}
            href="/admin/reviews"
            color="bg-amber-100"
            badge={stats.pendingReviewsCount > 0 ? `${stats.pendingReviewsCount} awaiting approval` : undefined}
            icon={
              <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            }
          />
        ) : (
          <StatCard
            title="Total Reviews"
            value={stats.totalReviewsCount}
            href="/admin/reviews"
            color="bg-amber-100"
            icon={
              <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            color="bg-emerald-100"
            icon={
              <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            }
          />
        )}
      </div>

      {/* ── Two Column: Recent Doctors + Pending Reviews ── */}
      <div className={`grid grid-cols-1 ${isSuperAdmin ? "lg:grid-cols-2" : "lg:grid-cols-1"} gap-6`}>

        {/* Recent Doctors (Only Super Admin) */}
        {isSuperAdmin && (
          <div className="card p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-gray-900">Recently Added Doctors</h2>
              <a
                href="/admin/doctors"
                className="text-xs font-medium text-[#1A6B3C] hover:underline"
              >
                View all →
              </a>
            </div>
            {stats.latestDoctors.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm">No doctors available yet</p>
                <a href="/admin/doctors/new" className="btn-primary text-sm mt-3 inline-flex">
                  Add Doctor
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.latestDoctors.map((doctor: any) => (
                  <div
                    key={doctor.id}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {doctor.full_name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{doctor.full_name}</p>
                        <p className="text-xs text-gray-400">{doctor.specialty}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {doctor.is_verified ? (
                        <span className="badge-success text-xs">✓ Verified</span>
                      ) : (
                        <span className="badge-warning text-xs">Pending</span>
                      )}
                      <span className="text-xs text-amber-500 font-medium">⭐ {doctor.avg_rating}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reviews (Pending for Super Admin, All for Doctor) */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">
              {isSuperAdmin ? "Pending Reviews" : "Recent Reviews"}
              {isSuperAdmin && stats.pendingReviewsCount > 0 && (
                <span className="ml-2 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-amber-500 rounded-full">
                  {stats.pendingReviewsCount}
                </span>
              )}
            </h2>
            <a
              href="/admin/reviews"
              className="text-xs font-medium text-[#1A6B3C] hover:underline"
            >
              View all →
            </a>
          </div>
          {stats.pendingReviews.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-gray-400 text-sm">
                {isSuperAdmin ? "All reviews are approved! 🎉" : "No reviews found."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.pendingReviews.map((review: any) => (
                <div
                  key={review.id}
                  className="p-3 rounded-xl border border-amber-100 bg-amber-50/50 hover:bg-amber-50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-xs font-medium text-gray-700">
                      {isSuperAdmin ? (review.doctor as any)?.full_name ?? "Unknown Doctor" : (review.is_approved ? "Approved" : "Pending")}
                    </p>
                    <div className="flex text-amber-400 flex-shrink-0">
                      {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-xs text-gray-500 line-clamp-2">{review.comment}</p>
                  )}
                  {isSuperAdmin && (
                    <a
                      href="/admin/reviews"
                      className="text-xs text-[#1A6B3C] font-medium mt-1.5 inline-block hover:underline"
                    >
                      Review now →
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div className="card p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {isSuperAdmin && (
            <a
              href="/admin/doctors/new"
              className="flex flex-col items-center gap-2 p-4 rounded-xl border text-center hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 bg-emerald-50 text-emerald-700 border-emerald-200"
            >
              <span className="text-2xl">👨‍⚕️</span>
              <span className="text-xs font-medium leading-tight">Add Doctor</span>
            </a>
          )}
          {!isSuperAdmin && (
            <a
              href="/admin/profile"
              className="flex flex-col items-center gap-2 p-4 rounded-xl border text-center hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 bg-emerald-50 text-emerald-700 border-emerald-200"
            >
              <span className="text-2xl">👨‍⚕️</span>
              <span className="text-xs font-medium leading-tight">My Profile</span>
            </a>
          )}
          <a
            href="/admin/schedules/new"
            className="flex flex-col items-center gap-2 p-4 rounded-xl border text-center hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 bg-violet-50 text-violet-700 border-violet-200"
          >
            <span className="text-2xl">📅</span>
            <span className="text-xs font-medium leading-tight">Add Schedule</span>
          </a>
          <a
            href="/admin/reviews"
            className="flex flex-col items-center gap-2 p-4 rounded-xl border text-center hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 bg-amber-50 text-amber-700 border-amber-200"
          >
            <span className="text-2xl">⭐</span>
            <span className="text-xs font-medium leading-tight">
              {isSuperAdmin ? "Approve Reviews" : "My Reviews"}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
