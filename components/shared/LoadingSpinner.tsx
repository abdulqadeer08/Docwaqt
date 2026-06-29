"use client";

import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

const SIZES = {
  sm: "w-4 h-4 border-2",
  md: "w-8 h-8 border-2",
  lg: "w-12 h-12 border-3",
};

export function LoadingSpinner({
  size = "md",
  className,
  label,
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label ?? "Loading..."}
      className={cn("flex flex-col items-center justify-center gap-3", className)}
    >
      <div
        className={cn(
          "rounded-full border-primary/20 border-t-primary animate-spin",
          SIZES[size]
        )}
        style={{ borderTopColor: "#1A6B3C" }}
      />
      {label && (
        <span className="text-sm text-muted-foreground animate-pulse">
          {label}
        </span>
      )}
    </div>
  );
}

/** Full-page loading overlay */
export function PageLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <p className="text-sm font-medium text-gray-600">{label}</p>
      </div>
    </div>
  );
}

/** Skeleton loading card */
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("card p-4 space-y-3 overflow-hidden", className)}>
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full shimmer" />
        <div className="flex-1 space-y-2">
          <div className="h-4 rounded shimmer" />
          <div className="h-3 w-2/3 rounded shimmer" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 rounded shimmer" />
        <div className="h-3 w-5/6 rounded shimmer" />
      </div>
      <div className="flex gap-2">
        <div className="h-6 w-20 rounded-full shimmer" />
        <div className="h-6 w-16 rounded-full shimmer" />
      </div>
    </div>
  );
}
