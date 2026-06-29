// ─── Database Entity Types ───────────────────────────────────────────────────

export interface City {
  id: string;
  name_en: string;
  name_ur: string | null;
  province: string | null;
}

export interface Hospital {
  id: string;
  name: string;
  city_id: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  is_verified: boolean;
  created_at: string;
  // Joined
  city?: City;
}

export interface Doctor {
  id: string;
  full_name: string;
  photo_url: string | null;
  specialty: DoctorSpecialty;
  qualifications: string[];
  experience_years: number | null;
  pmdc_number: string | null;
  languages: string[];
  city_id: string;
  is_verified: boolean;
  avg_rating: number;
  created_at: string;
  // Joined
  city?: City;
  schedules?: DoctorSchedule[];
  reviews?: Review[];
}

export interface DoctorSchedule {
  id: string;
  doctor_id: string;
  hospital_id: string;
  day_of_week: DayOfWeek;
  start_time: string; // "HH:MM:SS"
  end_time: string;   // "HH:MM:SS"
  slot_type: SlotType;
  is_active: boolean;
  // Joined
  doctor?: Doctor;
  hospital?: Hospital;
}

export interface Review {
  id: string;
  doctor_id: string;
  patient_id: string | null;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string | null;
  is_approved: boolean;
  created_at: string;
  // Joined
  doctor?: Doctor;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AdminRole;
  hospital_id: string | null;
  created_at: string;
}

// ─── Enum Types ───────────────────────────────────────────────────────────────

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;
// 0=Sunday, 1=Monday, 2=Tuesday, 3=Wednesday, 4=Thursday, 5=Friday, 6=Saturday

export const DAY_NAMES: Record<DayOfWeek, { en: string; ur: string; short: string }> = {
  0: { en: "Sunday",    ur: "اتوار",   short: "Sun" },
  1: { en: "Monday",    ur: "پیر",     short: "Mon" },
  2: { en: "Tuesday",   ur: "منگل",    short: "Tue" },
  3: { en: "Wednesday", ur: "بدھ",     short: "Wed" },
  4: { en: "Thursday",  ur: "جمعرات",  short: "Thu" },
  5: { en: "Friday",    ur: "جمعہ",    short: "Fri" },
  6: { en: "Saturday",  ur: "ہفتہ",    short: "Sat" },
};

export type SlotType = "regular" | "special" | "holiday";

export type AdminRole = "super_admin" | "hospital_admin" | "doctor_admin";

export type DoctorSpecialty =
  | "General Physician"
  | "Cardiologist"
  | "Dermatologist"
  | "Gynecologist"
  | "Orthopedic"
  | "Neurologist"
  | "Pediatrician"
  | "ENT"
  | "Ophthalmologist"
  | "Psychiatrist"
  | "Dentist"
  | "Other";

export const SPECIALTIES: DoctorSpecialty[] = [
  "General Physician",
  "Cardiologist",
  "Dermatologist",
  "Gynecologist",
  "Orthopedic",
  "Neurologist",
  "Pediatrician",
  "ENT",
  "Ophthalmologist",
  "Psychiatrist",
  "Dentist",
  "Other",
];

export const SPECIALTY_ICONS: Record<DoctorSpecialty, string> = {
  "General Physician": "🩺",
  "Cardiologist": "❤️",
  "Dermatologist": "🫧",
  "Gynecologist": "🤱",
  "Orthopedic": "🦴",
  "Neurologist": "🧠",
  "Pediatrician": "👶",
  "ENT": "👂",
  "Ophthalmologist": "👁️",
  "Psychiatrist": "🧘",
  "Dentist": "🦷",
  "Other": "⚕️",
};

export type Language = "en" | "ur";

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface UserSession {
  id: string;
  email: string;
  role: AdminRole | null;
  hospital_id: string | null;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// ─── Search & Filter Types ────────────────────────────────────────────────────

export interface DoctorSearchParams {
  city?: string;
  specialty?: DoctorSpecialty;
  q?: string;
  available_now?: boolean;
  hospital?: string;
  sort?: "rating" | "experience" | "relevance";
  page?: number;
}

// ─── Chat Types ───────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface ChatIntent {
  city?: string;
  specialty?: DoctorSpecialty;
  doctorName?: string;
  hospitalName?: string;
  day?: DayOfWeek;
  timeQuery?: "now" | "today" | "specific";
}

// ─── Admin Table/Form Types ───────────────────────────────────────────────────

export interface DoctorFormData {
  full_name: string;
  photo_url?: string;
  specialty: DoctorSpecialty;
  qualifications: string[];
  experience_years?: number;
  pmdc_number?: string;
  languages: string[];
  city_id: string;
  is_verified?: boolean;
}

export interface HospitalFormData {
  name: string;
  city_id: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  is_verified?: boolean;
}

export interface ScheduleFormData {
  doctor_id: string;
  hospital_id: string;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
  slot_type: SlotType;
  is_active: boolean;
}
