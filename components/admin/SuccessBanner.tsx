"use client";

import { useSearchParams } from "next/navigation";

const SUCCESS_MESSAGES: Record<string, string> = {
  added: "✅ Record kamiyabi se add ho gaya!",
  updated: "✅ Record kamiyabi se update ho gaya!",
  deleted: "✅ Record kamiyabi se delete ho gaya!",
};

/**
 * Reads the `?success=` or `?error=` query param and shows a dismissable banner.
 */
export function SuccessBanner() {
  const searchParams = useSearchParams();
  const success = searchParams.get("success");
  const error = searchParams.get("error");

  if (error) {
    return (
      <div
        role="alert"
        className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-sm"
      >
        <svg
          className="w-5 h-5 text-red-500 flex-shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p className="font-medium">{decodeURIComponent(error)}</p>
      </div>
    );
  }

  if (!success) return null;

  const message = SUCCESS_MESSAGES[success] ?? "✅ Operation kamiyab raha!";

  return (
    <div
      role="alert"
      className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-3 text-sm animate-[slideUp_0.3s_ease-out]"
    >
      <svg
        className="w-5 h-5 text-emerald-600 flex-shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <p className="font-medium">{message}</p>
    </div>
  );
}

