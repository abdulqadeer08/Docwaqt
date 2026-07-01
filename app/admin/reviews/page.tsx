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
    .order("is_approved", { ascending: true }) // pending first
    .order("created_at", { ascending: false });

  if (session?.role === "doctor_admin") {
    const { data: doctor } = await supabase
      .from("doctors")
      .select("id")
      .eq("user_id", session.id)
      .single();
    
    if (doctor) {
      query = query.eq("doctor_id", doctor.id);
    }
  }

  const { data: reviews, error } = await query;

  const pending = reviews?.filter((r) => !r.is_approved) ?? [];
  const approved = reviews?.filter((r) => r.is_approved) ?? [];
  const isSuperAdmin = session?.role === "super_admin";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isSuperAdmin ? "Reviews" : "My Reviews"}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {pending.length} pending · {approved.length} approved
        </p>
      </div>

      {/* Pending Reviews */}
      {pending.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-gray-700 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
            Pending Approval ({pending.length})
          </h2>
          {pending.map((review) => (
            <div key={review.id} className="card p-5 border-l-4 border-l-amber-400">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <p className="font-semibold text-gray-900 text-sm">
                      {(review.doctor as any)?.full_name}
                    </p>
                    <span className="text-xs text-gray-400">{(review.doctor as any)?.specialty}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex text-amber-400 text-base">
                      {"★".repeat(review.rating)}
                      <span className="text-gray-200">{"★".repeat(5 - review.rating)}</span>
                    </div>
                    <span className="text-xs text-gray-400">{formatRelativeDate(review.created_at)}</span>
                  </div>
                  {review.comment ? (
                    <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                  ) : (
                    <p className="text-sm text-gray-400 italic">Koi comment nahi</p>
                  )}
                </div>
                {isSuperAdmin && <ReviewActions reviewId={review.id} />}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No pending */}
      {pending.length === 0 && (
        <div className="card p-10 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
            <svg className="w-7 h-7 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="font-semibold text-gray-700 mb-1">Sab theek hai! 🎉</p>
          <p className="text-sm text-gray-400">Koi pending review nahi hai.</p>
        </div>
      )}

      {/* Approved Reviews */}
      {approved.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-gray-700 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            Approved Reviews ({approved.length})
          </h2>
          {approved.map((review) => (
            <div key={review.id} className="card p-5 border-l-4 border-l-emerald-400 opacity-80">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <p className="font-semibold text-gray-900 text-sm">
                      {(review.doctor as any)?.full_name}
                    </p>
                    <span className="badge-success text-xs">✓ Approved</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex text-amber-400 text-base">
                      {"★".repeat(review.rating)}
                      <span className="text-gray-200">{"★".repeat(5 - review.rating)}</span>
                    </div>
                    <span className="text-xs text-gray-400">{formatRelativeDate(review.created_at)}</span>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-gray-500">{review.comment}</p>
                  )}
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
