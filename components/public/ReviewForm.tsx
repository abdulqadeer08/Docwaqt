"use client";

import { useState } from "react";
import { Star } from "lucide-react";

export function ReviewForm({ doctorId, doctorName }: { doctorId: string, doctorName: string }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    
    try {
      const formData = new FormData();
      formData.append("doctor_id", doctorId);
      formData.append("rating", rating.toString());
      formData.append("comment", comment.trim());

      // Let's create an action for this or just call Supabase client directly since it's a public insert
      // We can use the supabase client. Wait, public users inserting a review? RLS allows inserts if public?
      // It's safer to use a Server Action `submitReview` from a new actions file. Let's assume we'll create it.
      const { submitReview } = await import("./actions");
      const res = await submitReview(formData);
      
      if (res?.error) {
        setStatus("error");
        setErrorMsg(res.error);
      } else {
        setStatus("success");
      }
    } catch (err: any) {
      setStatus("error");
      setErrorMsg("Kuch masla hua. Dubara koshish karein.");
    }
  };

  if (status === "success") {
    return (
      <div className="bg-emerald-50 text-emerald-800 p-6 rounded-xl border border-emerald-100 text-center">
        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h4 className="font-bold text-lg mb-1">Review Submit Ho Gaya!</h4>
        <p className="text-sm opacity-80">Aapka review approval ke baad is page par show hoga. Shukriya!</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
      <h3 className="font-bold text-lg text-gray-900 mb-4">Aapka Tajurba Kaisa Raha?</h3>
      
      {status === "error" && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">
          {errorMsg}
        </div>
      )}

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="p-1 focus:outline-none hover:scale-110 transition-transform"
            >
              <Star className={`w-8 h-8 ${star <= rating ? "fill-amber-400 text-amber-400" : "fill-gray-100 text-gray-200"}`} />
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Comment (Optional)</label>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={`${doctorName} ke baare mein apne khayalat likhein...`}
          className="w-full input-base resize-none"
          disabled={status === "loading"}
        />
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="btn-primary w-full justify-center"
      >
        {status === "loading" ? "Submitting..." : "Review Submit Karein"}
      </button>
    </form>
  );
}
