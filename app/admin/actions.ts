"use server";

import { createServiceClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// ── Hospitals ─────────────────────────────────────────────────────────────────

export async function createHospital(formData: FormData) {
  const supabase = createServiceClient();

  const payload = {
    name: formData.get("name") as string,
    city_id: formData.get("city_id") as string,
    address: (formData.get("address") as string) || null,
    phone: (formData.get("phone") as string) || null,
    latitude: formData.get("latitude") ? parseFloat(formData.get("latitude") as string) : null,
    longitude: formData.get("longitude") ? parseFloat(formData.get("longitude") as string) : null,
    is_verified: formData.get("is_verified") === "true",
  };

  const { error } = await supabase.from("hospitals").insert(payload);
  if (error) return { error: error.message };

  revalidatePath("/admin/hospitals");
  redirect("/admin/hospitals?success=added");
}

export async function updateHospital(id: string, formData: FormData) {
  const supabase = createServiceClient();

  const payload = {
    name: formData.get("name") as string,
    city_id: formData.get("city_id") as string,
    address: (formData.get("address") as string) || null,
    phone: (formData.get("phone") as string) || null,
    latitude: formData.get("latitude") ? parseFloat(formData.get("latitude") as string) : null,
    longitude: formData.get("longitude") ? parseFloat(formData.get("longitude") as string) : null,
    is_verified: formData.get("is_verified") === "true",
  };

  const { error } = await supabase.from("hospitals").update(payload).eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/hospitals");
  redirect("/admin/hospitals?success=updated");
}

export async function deleteHospital(id: string) {
  const supabase = createServiceClient();
  const { error } = await supabase.from("hospitals").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/hospitals");
  redirect("/admin/hospitals?success=deleted");
}

// ── Doctors ───────────────────────────────────────────────────────────────────

export async function createDoctor(formData: FormData) {
  const supabase = createServiceClient();

  const qualifications = formData.getAll("qualifications[]") as string[];
  const languages = formData.getAll("languages[]") as string[];

  const payload = {
    full_name: formData.get("full_name") as string,
    specialty: formData.get("specialty") as string,
    city_id: formData.get("city_id") as string,
    experience_years: formData.get("experience_years") ? parseInt(formData.get("experience_years") as string) : null,
    pmdc_number: (formData.get("pmdc_number") as string) || null,
    photo_url: (formData.get("photo_url") as string) || null,
    is_verified: formData.get("is_verified") === "true",
    qualifications,
    languages,
  };

  const { error } = await supabase.from("doctors").insert(payload);
  if (error) {
    if (error.message.includes("pmdc_number")) {
      return { error: "Yeh PMDC number pehle se registered hai." };
    }
    return { error: error.message };
  }

  revalidatePath("/admin/doctors");
  redirect("/admin/doctors?success=added");
}

export async function updateDoctor(id: string, formData: FormData) {
  const supabase = createServiceClient();

  const qualifications = formData.getAll("qualifications[]") as string[];
  const languages = formData.getAll("languages[]") as string[];

  const payload = {
    full_name: formData.get("full_name") as string,
    specialty: formData.get("specialty") as string,
    city_id: formData.get("city_id") as string,
    experience_years: formData.get("experience_years") ? parseInt(formData.get("experience_years") as string) : null,
    pmdc_number: (formData.get("pmdc_number") as string) || null,
    photo_url: (formData.get("photo_url") as string) || null,
    is_verified: formData.get("is_verified") === "true",
    qualifications,
    languages,
  };

  const { error } = await supabase.from("doctors").update(payload).eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/doctors");
  redirect("/admin/doctors?success=updated");
}

export async function deleteDoctor(id: string) {
  const supabase = createServiceClient();
  const { error } = await supabase.from("doctors").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/doctors");
  redirect("/admin/doctors?success=deleted");
}

// ── Schedules ─────────────────────────────────────────────────────────────────

export async function createSchedule(formData: FormData) {
  const supabase = createServiceClient();

  const payload = {
    doctor_id: formData.get("doctor_id") as string,
    hospital_id: formData.get("hospital_id") as string,
    day_of_week: parseInt(formData.get("day_of_week") as string),
    start_time: (formData.get("start_time") as string) + ":00",
    end_time: (formData.get("end_time") as string) + ":00",
    slot_type: formData.get("slot_type") as string,
    is_active: formData.get("is_active") === "true",
  };

  const { error } = await supabase.from("doctor_schedules").insert(payload);
  if (error) return { error: error.message };

  revalidatePath("/admin/schedules");
  redirect("/admin/schedules?success=added");
}

export async function updateSchedule(id: string, formData: FormData) {
  const supabase = createServiceClient();

  const payload = {
    doctor_id: formData.get("doctor_id") as string,
    hospital_id: formData.get("hospital_id") as string,
    day_of_week: parseInt(formData.get("day_of_week") as string),
    start_time: (formData.get("start_time") as string) + ":00",
    end_time: (formData.get("end_time") as string) + ":00",
    slot_type: formData.get("slot_type") as string,
    is_active: formData.get("is_active") === "true",
  };

  const { error } = await supabase.from("doctor_schedules").update(payload).eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/schedules");
  redirect("/admin/schedules?success=updated");
}

export async function deleteSchedule(id: string) {
  const supabase = createServiceClient();
  const { error } = await supabase.from("doctor_schedules").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/schedules");
  redirect("/admin/schedules?success=deleted");
}

// ── Reviews ───────────────────────────────────────────────────────────────────

export async function approveReview(id: string) {
  const supabase = createServiceClient();
  const { error } = await supabase.from("reviews").update({ is_approved: true }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/reviews");
}

export async function unapproveReview(id: string) {
  const supabase = createServiceClient();
  const { error } = await supabase.from("reviews").update({ is_approved: false }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/reviews");
}

export async function deleteReview(id: string) {
  const supabase = createServiceClient();
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/reviews");
}
