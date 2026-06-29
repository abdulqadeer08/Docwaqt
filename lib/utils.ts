import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { DayOfWeek } from "@/types";

// ─── Tailwind Class Merger ────────────────────────────────────────────────────
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ─── Time Formatting ─────────────────────────────────────────────────────────
/**
 * Converts "HH:MM:SS" to "H:MM AM/PM"
 */
export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`;
}

/**
 * Format time range "9:00 AM – 1:00 PM"
 */
export function formatTimeRange(start: string, end: string): string {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

/**
 * Get current day of week (0=Sun, 6=Sat)
 */
export function getCurrentDay(): DayOfWeek {
  return new Date().getDay() as DayOfWeek;
}

/**
 * Get current time as "HH:MM:SS"
 */
export function getCurrentTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:00`;
}

/**
 * Check if a time is within a range
 */
export function isTimeInRange(
  current: string,
  start: string,
  end: string
): boolean {
  return current >= start && current <= end;
}

// ─── Date Formatting ─────────────────────────────────────────────────────────
export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateString));
}

export function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return formatDate(dateString);
}

// ─── String Utilities ─────────────────────────────────────────────────────────
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}…`;
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ─── Rating Utilities ─────────────────────────────────────────────────────────
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

// ─── URL Utilities ────────────────────────────────────────────────────────────
export function buildSearchUrl(params: Record<string, string | undefined>): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) searchParams.set(key, value);
  }
  const query = searchParams.toString();
  return query ? `/search?${query}` : "/search";
}

// ─── Validation ───────────────────────────────────────────────────────────────
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPMDC(pmdc: string): boolean {
  return /^[A-Z0-9-]{5,20}$/.test(pmdc);
}

// ─── Error Handling ───────────────────────────────────────────────────────────
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "An unexpected error occurred";
}
