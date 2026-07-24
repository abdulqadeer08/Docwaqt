import React, { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";
import type { Metadata } from "next";
import { DoctorAnalyticsChart, AdminAnalyticsChart, LivePulse } from "@/components/dashboard/DashboardCharts";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

// ── Helpers ─────────────────────────────────────────────────────────

// AI Tag Generator for Reviews
const getReviewTags = (comment: string, rating: number) => {
  if (!comment) return [];
  const tags = [];
  const lower = comment.toLowerCase();
  if (rating >= 4) tags.push("Excellent");
  if (lower.includes("time") || lower.includes("wait")) tags.push("Punctual");
  if (lower.includes("listen") || lower.includes("detail")) tags.push("Good Listener");
  if (lower.includes("clean") || lower.includes("hygiene")) tags.push("Clean Clinic");
  if (lower.includes("friendly") || lower.includes("nice")) tags.push("Friendly");
  return tags.slice(0, 2);
};

// Date helpers
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const todayIndex = new Date().getDay(); // 0 is Sunday

// ── Stats fetch karna (server side) ─────────────────────────────────────────
async function getDashboardStats(session: any) {
  const supabase = await createClient();

  if (session.role === "super_admin") {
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

      const startOfToday = new Date();
      startOfToday.setHours(0,0,0,0);
      const { data: activityLogs } = await supabase
        .from("platform_activity")
        .select("created_at")
        .gte("created_at", startOfToday.toISOString());

      const adminActivityData = Array(24).fill(0).map((_, i) => ({ time: `${i}:00`, activeUsers: 0 }));
      activityLogs?.forEach(act => {
        const h = new Date(act.created_at).getHours();
        adminActivityData[h].activeUsers += 1;
      });

      return {
        doctorsCount: doctorsCount ?? 0,
        schedulesCount: schedulesCount ?? 0,
        pendingReviewsCount: pendingReviewsCount ?? 0,
        totalReviewsCount: totalReviewsCount ?? 0,
        latestDoctors: latestDoctors ?? [],
        pendingReviews: pendingReviews ?? [],
        avgRating: 0,
        doctorProfile: null,
        todaySchedules: [],
        chartData: adminActivityData,
      };
  } else {
    // doctor_admin stats
    const { data: doctorData } = await supabase
      .from("doctors")
      .select("*")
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
        doctorProfile: null,
        todaySchedules: [],
        chartData: [],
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

    // Get today's schedule
    const { data: todaySchedules } = await supabase
      .from("doctor_schedules")
      .select("*")
      .eq("doctor_id", doctorData.id)
      .eq("day_of_week", todayIndex)
      .eq("is_active", true)
      .order("start_time");

    // Calculate completeness
    let filledFields = 0;
    const totalFields = 5;
    if (doctorData.photo_url) filledFields++;
    if (doctorData.specialty) filledFields++;
    if (doctorData.qualifications && doctorData.qualifications.length > 0) filledFields++;
    if (doctorData.experience_years) filledFields++;
    if (doctorData.pmdc_number) filledFields++;
    const profileCompleteness = Math.round((filledFields / totalFields) * 100);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const { data: views } = await supabase
      .from("profile_views")
      .select("viewed_at")
      .eq("doctor_id", doctorData.id)
      .gte("viewed_at", sevenDaysAgo.toISOString());

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const doctorActivityData: any[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      doctorActivityData.push({ 
        name: days[d.getDay()], 
        views: 0, 
        bookings: 0,
        dateStr: d.toDateString() 
      });
    }

    views?.forEach(v => {
      const vDate = new Date(v.viewed_at).toDateString();
      const dayData = doctorActivityData.find(d => d.dateStr === vDate);
      if (dayData) dayData.views += 1;
    });

    return {
      doctorsCount: 0,
      schedulesCount: schedulesCount ?? 0,
      pendingReviewsCount: 0,
      totalReviewsCount: totalReviewsCount ?? 0,
      latestDoctors: [],
      pendingReviews: latestReviews ?? [],
      avgRating: doctorData.avg_rating ?? 0,
      doctorProfile: { ...doctorData, completeness: profileCompleteness },
      todaySchedules: todaySchedules ?? [],
      chartData: doctorActivityData,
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
  value: number | string;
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
      className={`group relative overflow-hidden flex flex-col justify-between p-6 rounded-3xl bg-gradient-to-br ${gradientFrom} ${gradientTo} shadow-lg hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 animate-fade-in-up ${delay}`}
      style={{ boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }}
    >
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      
      <div className="relative z-10 flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-semibold text-white/80 mb-1 uppercase tracking-wider">{title}</p>
          <p className="text-4xl font-extrabold text-white tracking-tight">{value.toLocaleString()}</p>
          {badge && (
            <div className="mt-4">
              <span className="inline-flex items-center text-[10px] font-bold text-amber-900 bg-amber-400/90 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm">
                <span className="w-1.5 h-1.5 bg-amber-900 rounded-full mr-1.5 animate-pulse" />
                {badge}
              </span>
            </div>
          )}
        </div>
        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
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

  const isSuperAdmin = session?.role === "super_admin";

  const now = new Date();
  const currentHourMin = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:00`;

  return (
    <div className="space-y-10 max-w-7xl mx-auto">
      {/* ── Profile Completion (Doctor Only) ── */}
      {!isSuperAdmin && stats.doctorProfile && stats.doctorProfile.completeness < 100 && (
        <div className="bg-white p-5 rounded-2xl border border-blue-100 shadow-sm flex flex-col md:flex-row items-center gap-6 animate-fade-in-up">
          <div className="flex-1 w-full">
            <div className="flex justify-between items-end mb-2">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Profile Completion</h3>
                <p className="text-xs text-gray-500">Complete your profile to rank higher in searches.</p>
              </div>
              <span className="text-sm font-bold text-blue-600">{stats.doctorProfile.completeness}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000 ease-out" 
                style={{ width: `${stats.doctorProfile.completeness}%` }}
              ></div>
            </div>
          </div>
          <a href="/admin/profile" className="w-full md:w-auto px-6 py-2.5 bg-blue-50 text-blue-700 font-bold text-sm rounded-xl hover:bg-blue-100 transition-colors text-center whitespace-nowrap">
            Complete Profile
          </a>
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-fade-in-up relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              {isSuperAdmin ? "Admin Dashboard" : "Overview"}
            </h1>
            {isSuperAdmin && <LivePulse />}
          </div>
          <p className="text-gray-500 mt-1.5 text-sm font-medium">
            {isSuperAdmin
              ? "Platform statistics and activities."
              : "Your schedule and appointments at a glance."}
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

      {/* ── Top Section: Stats ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up animation-delay-100 mb-6">
        {isSuperAdmin ? (
          <>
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
            <StatCard
              title="Active Schedules"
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
          </>
        ) : (
          <>
            <StatCard
              title="My Schedules"
              value={stats.schedulesCount}
              href="/admin/schedules"
              gradientFrom="from-violet-400"
              gradientTo="to-violet-600"
              delay="animation-delay-100"
              icon={
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              }
            />
            <StatCard
              title="Total Reviews"
              value={stats.totalReviewsCount}
              href="/admin/reviews"
              gradientFrom="from-amber-400"
              gradientTo="to-orange-500"
              delay="animation-delay-200"
              icon={
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              }
            />
            <StatCard
              title="Avg Rating"
              value={stats.avgRating}
              href="/admin/reviews"
              gradientFrom="from-emerald-400"
              gradientTo="to-emerald-600"
              delay="animation-delay-300"
              icon={
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              }
            />
          </>
        )}
      </div>

      {/* ── Analytics Chart ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-900/20 animate-fade-in-up animation-delay-200 mt-6 group" style={{ boxShadow: "0 20px 40px -10px rgba(15, 23, 42, 0.4)" }}>
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none transition-transform duration-700 group-hover:scale-150" />
        <div className="flex items-center justify-between mb-6 relative z-10">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              {isSuperAdmin ? "Platform Traffic" : "Profile Analytics"}
            </h2>
            <p className="text-sm text-slate-300 mt-1 font-medium">
              {isSuperAdmin ? "Active users interacting with DoctorWaqt today" : "Profile views and bookings over the last 7 days"}
            </p>
          </div>
          <div className="px-4 py-1.5 bg-white/10 backdrop-blur-md text-white text-xs font-bold rounded-xl border border-white/20 shadow-sm">
            {isSuperAdmin ? "Today" : "Last 7 Days"}
          </div>
        </div>
        <div className="w-full relative z-10">
          {isSuperAdmin ? <AdminAnalyticsChart data={stats.chartData as any} /> : <DoctorAnalyticsChart data={stats.chartData as any} />}
        </div>
      </div>

      {/* ── Two Column: Middle Section ── */}
      <div className={`grid grid-cols-1 ${isSuperAdmin ? "lg:grid-cols-2" : "lg:grid-cols-2"} gap-6 animate-fade-in-up animation-delay-400 mt-6`}>

        {/* ── Admin: Recent Doctors | Doctor: Today's Timeline ── */}
        <div className="relative overflow-hidden bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col group">
          <div className="absolute top-0 left-0 -mt-16 -ml-16 w-64 h-64 bg-emerald-50 rounded-full blur-3xl pointer-events-none transition-transform duration-700 group-hover:scale-150" />
          
          {isSuperAdmin ? (
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 tracking-tight">Recently Added Doctors</h2>
                  <p className="text-sm text-gray-500 mt-1 font-medium">The newest members on DoctorWaqt</p>
                </div>
                <a
                  href="/admin/doctors"
                  className="text-xs font-bold text-emerald-700 bg-emerald-50 px-4 py-2 rounded-xl hover:bg-emerald-100 transition-colors shadow-sm"
                >
                  View all →
                </a>
              </div>
              {stats.latestDoctors.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-100 mt-auto mb-auto">
                  <p className="text-gray-500 text-sm font-medium">No doctors available yet</p>
                  <a href="/admin/doctors/new" className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm mt-4 inline-flex shadow-sm font-bold hover:bg-emerald-700 transition-colors">
                    Add First Doctor
                  </a>
                </div>
              ) : (
                <div className="space-y-4 flex-1">
                  {stats.latestDoctors.map((doctor: any) => (
                    <div
                      key={doctor.id}
                      className="flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 text-lg font-bold flex-shrink-0 shadow-sm">
                          {doctor.full_name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{doctor.full_name}</p>
                          <p className="text-xs font-medium text-gray-500 mt-0.5">{doctor.specialty}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {doctor.is_verified ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shadow-sm">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                            VERIFIED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full shadow-sm">
                            PENDING
                          </span>
                        )}
                        <span className="text-xs text-gray-700 font-bold bg-gray-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <svg className="w-3 h-3 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                          {doctor.avg_rating}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="relative z-10 flex flex-col h-full">
              {/* Doctor's Today Schedule Timeline */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 tracking-tight">Today's Schedule</h2>
                  <p className="text-sm text-gray-500 mt-1 font-medium">Your shifts for {DAYS[todayIndex]}</p>
                </div>
                <a
                  href="/admin/schedules"
                  className="text-xs font-bold text-emerald-700 bg-emerald-50 px-4 py-2 rounded-xl hover:bg-emerald-100 transition-colors shadow-sm"
                >
                  Manage →
                </a>
              </div>

              {stats.todaySchedules.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-100 mt-auto mb-auto">
                  <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">☕</span>
                  </div>
                  <p className="text-gray-900 font-bold mb-1">No shifts today</p>
                  <p className="text-gray-500 text-sm">Enjoy your day off!</p>
                </div>
              ) : (
                <div className="relative pl-4 space-y-6 flex-1 py-2 overflow-y-auto max-h-[300px] no-scrollbar">
                  <div className="absolute top-4 bottom-4 left-[11px] w-0.5 bg-gray-200 rounded-full" />
                  {stats.todaySchedules.map((schedule: any, idx: number) => {
                    const isLive = currentHourMin >= schedule.start_time && currentHourMin <= schedule.end_time;
                    const isPast = currentHourMin > schedule.end_time;
                    
                    return (
                      <div key={schedule.id} className="relative pl-6">
                        {/* Timeline Node */}
                        <div className={`absolute left-0 top-1.5 w-6 h-6 -translate-x-1/2 rounded-full border-4 border-emerald-100 flex items-center justify-center ${isLive ? 'bg-amber-400' : isPast ? 'bg-gray-200' : 'bg-emerald-500'}`}>
                          {isLive && <span className="absolute w-full h-full rounded-full bg-amber-400 animate-ping opacity-75" />}
                        </div>
                        
                        <div className={`p-4 rounded-2xl border transition-all ${isLive ? 'border-amber-200 bg-amber-50 shadow-sm' : 'border-gray-100 bg-white shadow-sm hover:shadow-md'}`}>
                          <div className="flex items-start justify-between mb-1">
                            <h4 className="font-bold text-sm text-gray-900">
                              {schedule.start_time.slice(0,5)} - {schedule.end_time.slice(0,5)}
                            </h4>
                            {isLive && (
                              <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full animate-pulse shadow-sm border border-amber-200">
                                LIVE NOW
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 font-medium mb-2">{schedule.clinic_name}</p>
                          <div className="flex gap-2 mt-2">
                            <span className="text-[10px] font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded-md border border-gray-200">
                              {schedule.slot_type}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Reviews (Pending for Super Admin, All for Doctor) ── */}
        <div className="relative overflow-hidden bg-white/70 backdrop-blur-xl border border-white/60 rounded-[2rem] p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col group">
          <div className="absolute -bottom-16 -right-16 w-72 h-72 bg-amber-200/40 rounded-full blur-[80px] pointer-events-none transition-transform duration-1000 group-hover:scale-150 group-hover:bg-amber-300/40" />
          <div className="absolute -top-16 -left-16 w-48 h-48 bg-orange-100/40 rounded-full blur-[60px] pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-gray-500 tracking-tight">
                {isSuperAdmin ? "Reviews requiring attention" : "Recent Reviews"}
              </h2>
              <p className="text-sm text-gray-500 mt-1 font-medium">
                {isSuperAdmin ? "Approve or reject patient feedback" : "What patients are saying about you"}
              </p>
            </div>
            <a
              href="/admin/reviews"
              className="text-xs font-bold text-amber-700 bg-amber-50 px-4 py-2 rounded-xl hover:bg-amber-100 transition-colors flex-shrink-0 shadow-sm"
            >
              View all →
            </a>
          </div>
          {stats.pendingReviews.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-100 relative z-10 mt-auto mb-auto">
              <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mx-auto mb-4 shadow-sm">
                <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-gray-900 font-bold mb-1">
                {isSuperAdmin ? "You're all caught up! 🎉" : "No reviews yet."}
              </p>
              <p className="text-gray-500 text-sm">
                {isSuperAdmin ? "No pending reviews await your approval." : "Waiting for patients to leave a review."}
              </p>
            </div>
          ) : (
            <div className="space-y-4 relative z-10 overflow-y-auto max-h-[300px] no-scrollbar">
              {stats.pendingReviews.map((review: any) => {
                const aiTags = getReviewTags(review.comment, review.rating);
                
                return (
                  <div
                    key={review.id}
                    className="relative p-5 rounded-[1.5rem] bg-white/80 backdrop-blur-sm border border-white/60 shadow-[0_4px_15px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(251,191,36,0.1)] hover:-translate-y-1 transition-all duration-300 overflow-hidden group/review"
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-amber-300 to-amber-500 scale-y-0 group-hover/review:scale-y-100 transition-transform duration-300 origin-center rounded-r-full" />
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <p className="text-sm font-bold text-gray-900">
                          {isSuperAdmin ? (review.doctor as any)?.full_name ?? "Unknown Doctor" : (review.is_approved ? "Approved Review" : "Pending Approval")}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex text-amber-400 text-sm">
                            {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                          </div>
                        </div>
                      </div>
                      {isSuperAdmin && (
                        <a
                          href="/admin/reviews"
                          className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-full hover:bg-amber-100 transition-colors shadow-sm"
                        >
                          REVIEW NOW
                        </a>
                      )}
                    </div>
                    {review.comment && (
                      <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-xl border border-gray-100 mt-2">
                        "{review.comment}"
                      </p>
                    )}
                    {/* Patient Feedback AI Chips */}
                    {aiTags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {aiTags.map(tag => (
                          <span key={tag} className="text-[10px] font-bold text-gray-700 bg-gray-100 border border-gray-200 px-2 py-1 rounded-md flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div className="animate-fade-in-up animation-delay-500 mt-10">
        <div className="flex items-center justify-between mb-6 px-2">
          <div>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Quick Actions</h2>
            <p className="text-sm text-gray-500 mt-1">Jump right into your daily tasks.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {isSuperAdmin && (
            <a
              href="/admin/doctors/new"
              className="group relative overflow-hidden flex flex-col justify-between p-6 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:-translate-y-1.5 transition-all duration-300"
            >
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
              <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white mb-8 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
              </div>
              <div className="relative z-10 flex items-end justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white leading-tight">Add Doctor</h3>
                  <p className="text-emerald-100 text-sm mt-1 font-medium">Register profile</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-md group-hover:bg-white group-hover:text-emerald-600 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                </div>
              </div>
            </a>
          )}
          
          {!isSuperAdmin && (
            <a
              href="/admin/profile"
              className="group relative overflow-hidden flex flex-col justify-between p-6 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-1.5 transition-all duration-300"
            >
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
              <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white mb-8 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </div>
              <div className="relative z-10 flex items-end justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white leading-tight">My Profile</h3>
                  <p className="text-blue-100 text-sm mt-1 font-medium">Update details</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-md group-hover:bg-white group-hover:text-blue-600 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                </div>
              </div>
            </a>
          )}

          <a
            href="/admin/schedules/new"
            className="group relative overflow-hidden flex flex-col justify-between p-6 rounded-3xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 hover:-translate-y-1.5 transition-all duration-300"
          >
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white mb-8 group-hover:scale-110 transition-transform duration-300">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
            <div className="relative z-10 flex items-end justify-between">
              <div>
                <h3 className="text-lg font-bold text-white leading-tight">Add Schedule</h3>
                <p className="text-violet-100 text-sm mt-1 font-medium">Manage timings</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-md group-hover:bg-white group-hover:text-violet-600 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
              </div>
            </div>
          </a>

          <a
            href="/admin/reviews"
            className="group relative overflow-hidden flex flex-col justify-between p-6 rounded-3xl bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 hover:-translate-y-1.5 transition-all duration-300"
          >
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white mb-8 group-hover:scale-110 transition-transform duration-300">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
            </div>
            <div className="relative z-10 flex items-end justify-between">
              <div>
                <h3 className="text-lg font-bold text-white leading-tight">
                  {isSuperAdmin ? "Reviews" : "Feedback"}
                </h3>
                <p className="text-amber-100 text-sm mt-1 font-medium">Read & respond</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-md group-hover:bg-white group-hover:text-amber-600 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
              </div>
            </div>
          </a>

          <a
            href="/search"
            className="group relative overflow-hidden flex flex-col justify-between p-6 rounded-3xl bg-gradient-to-br from-slate-700 to-slate-900 shadow-lg shadow-slate-700/30 hover:shadow-slate-700/50 hover:-translate-y-1.5 transition-all duration-300"
          >
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white mb-8 group-hover:scale-110 transition-transform duration-300">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <div className="relative z-10 flex items-end justify-between">
              <div>
                <h3 className="text-lg font-bold text-white leading-tight">Search</h3>
                <p className="text-slate-300 text-sm mt-1 font-medium">Find doctors</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-md group-hover:bg-white group-hover:text-slate-800 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
              </div>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
