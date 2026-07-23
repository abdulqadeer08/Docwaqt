import { createClient } from "@/lib/supabase/server";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { formatRelativeDate } from "@/lib/utils";
import { getSession } from "@/lib/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Reviews — Admin" };

export default async function AdminReviewsPage() {
  const session = await getSession();
  const supabase = await createClient();

  let query = supabase
    .from("reviews")
    .select(`id, rating, comment, is_approved, created_at, doctor:doctors(full_name, specialty)`)
    .order("is_approved", { ascending: true })
    .order("created_at", { ascending: false });

  if (session?.role === "doctor_admin") {
    const { data: doctor } = await supabase.from("doctors").select("id").eq("user_id", session.id).single();
    if (doctor) query = query.eq("doctor_id", doctor.id);
  }

  const { data: reviews, error } = await query;
  const pending = reviews?.filter((r) => !r.is_approved) ?? [];
  const approved = reviews?.filter((r) => r.is_approved) ?? [];
  const isSuperAdmin = session?.role === "super_admin";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl p-6 md:p-8" style={{ background: "linear-gradient(135deg, rgba(217,119,6,0.2) 0%, rgba(5,14,26,0.4) 60%)", border: "1px solid rgba(217,119,6,0.25)", backdropFilter: "blur(20px)" }}>
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full" style={{ background: "radial-gradient(circle, rgba(217,119,6,0.25) 0%, transparent 70%)", transform: "translate(30%, -40%)" }} />
        <div className="relative z-10">
          <p className="text-amber-400 text-xs font-bold tracking-widest uppercase mb-2">Patient Feedback</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">{isSuperAdmin ? "Reviews" : "My Reviews"}</h1>
          <div className="flex items-center gap-4 mt-3">
            {pending.length > 0 && <span className="flex items-center gap-1.5 text-xs font-semibold text-white/60"><span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />{pending.length} Awaiting Approval</span>}
            <span className="flex items-center gap-1.5 text-xs font-semibold text-white/60"><span className="w-2 h-2 rounded-full bg-emerald-400" />{approved.length} Approved</span>
          </div>
        </div>
      </div>

      {/* Pending Reviews */}
      {pending.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <h2 className="text-xs font-bold text-white/50 uppercase tracking-widest">Pending Approval ({pending.length})</h2>
          </div>
          {pending.map((review) => (
            <div key={review.id} className="relative rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(217,119,6,0.25)", backdropFilter: "blur(20px)" }}>
              <div className="absolute left-0 top-4 bottom-4 w-0.5 rounded-r-full" style={{ background: "linear-gradient(180deg, #fbbf24, #d97706)" }} />
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <p className="font-bold text-white">{(review.doctor as any)?.full_name}</p>
                    <span className="text-xs text-white/40 font-medium">{(review.doctor as any)?.specialty}</span>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex text-amber-400 text-sm">{"★".repeat(review.rating)}<span className="text-white/10">{"★".repeat(5 - review.rating)}</span></div>
                    <span className="text-[11px] font-medium text-white/30">{formatRelativeDate(review.created_at)}</span>
                  </div>
                  {review.comment ? (
                    <p className="text-sm text-white/60 leading-relaxed p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>{review.comment}</p>
                  ) : (
                    <p className="text-sm text-white/30 italic">No comment provided</p>
                  )}
                </div>
                {isSuperAdmin && <ReviewActions reviewId={review.id} />}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* All caught up */}
      {pending.length === 0 && (
        <div className="rounded-2xl p-12 text-center" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)" }}>
            <svg className="w-8 h-8 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          </div>
          <p className="text-white font-bold text-lg mb-1">All caught up! 🎉</p>
          <p className="text-white/40 text-sm">No pending reviews waiting for approval.</p>
        </div>
      )}

      {/* Approved Reviews */}
      {approved.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <h2 className="text-xs font-bold text-white/50 uppercase tracking-widest">Approved ({approved.length})</h2>
          </div>
          {approved.map((review) => (
            <div key={review.id} className="relative rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 opacity-70 hover:opacity-100" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", backdropFilter: "blur(20px)" }}>
              <div className="absolute left-0 top-4 bottom-4 w-0.5 rounded-r-full" style={{ background: "linear-gradient(180deg, #34d399, #059669)" }} />
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <p className="font-bold text-white">{(review.doctor as any)?.full_name}</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-400/10 px-2 py-0.5 rounded-full border border-emerald-400/20">APPROVED</span>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex text-amber-400 text-sm">{"★".repeat(review.rating)}<span className="text-white/10">{"★".repeat(5 - review.rating)}</span></div>
                    <span className="text-[11px] font-medium text-white/30">{formatRelativeDate(review.created_at)}</span>
                  </div>
                  {review.comment && <p className="text-sm text-white/50 leading-relaxed p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>{review.comment}</p>}
                </div>
                {isSuperAdmin && <ReviewActions reviewId={review.id} isApproved />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}