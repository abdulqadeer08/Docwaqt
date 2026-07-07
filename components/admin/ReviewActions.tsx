"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { approveReview, unapproveReview, deleteReview as adminDeleteReview } from "@/app/admin/actions";

interface ReviewActionsProps {
  reviewId: string;
  isApproved?: boolean;
}

export function ReviewActions({ reviewId, isApproved = false }: ReviewActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const approve = async () => {
    setLoading(true);
    await approveReview(reviewId);
    setLoading(false);
  };

  const unapprove = async () => {
    setLoading(true);
    await unapproveReview(reviewId);
    setLoading(false);
  };

  const deleteReview = async () => {
    if (!confirm("Are you sure you want to permanently delete this review?")) return;
    setLoading(true);
    await adminDeleteReview(reviewId);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex-shrink-0">
        <svg className="animate-spin w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  if (!isApproved) {
    return (
      <div className="flex flex-col gap-2 flex-shrink-0">
        <button
          onClick={approve}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          Approve
        </button>
        <button
          onClick={deleteReview}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Reject
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 flex-shrink-0">
      <button
        onClick={unapprove}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors"
      >
        Unapprove
      </button>
      <button
        onClick={deleteReview}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-500 border border-red-100 hover:bg-red-50 rounded-lg transition-colors"
      >
        Delete
      </button>
    </div>
  );
}
