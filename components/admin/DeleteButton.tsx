"use client";

import { useState } from "react";

interface DeleteButtonProps {
  /** Server action to call on confirm — should redirect on success */
  action: () => Promise<{ error: string } | void>;
  /** Confirmation message to show in dialog */
  confirmMessage?: string;
  /** Button label */
  label?: string;
  /** Size variant */
  size?: "sm" | "icon";
}

/**
 * Reusable delete button — shows a confirm dialog then calls the server action.
 * Use with a server action that handles redirect internally.
 */
export function DeleteButton({
  action,
  confirmMessage = "Are you sure you want to delete this item? This action cannot be undone.",
  label = "Delete",
  size = "icon",
}: DeleteButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    if (!confirm(confirmMessage)) return;
    setError(null);
    setLoading(true);
    try {
      const res = await action();
      if (res && "error" in res) {
        setError(res.error);
        setLoading(false);
      }
      // On success, server action redirects — component unmounts
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-1.5">
        <svg
          className="animate-spin w-4 h-4 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      </div>
    );
  }

  return (
    <div>
      {error && (
        <p className="text-xs text-red-500 mb-1">{error}</p>
      )}
      {size === "icon" ? (
        <button
          onClick={handleClick}
          title="Delete"
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      ) : (
        <button
          onClick={handleClick}
          className="px-4 py-2.5 text-sm font-medium text-red-600 border-2 border-red-200 rounded-lg hover:bg-red-50 transition-all"
        >
          {label}
        </button>
      )}
    </div>
  );
}
