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
  return { success: true };
}

export async function updateDoctor(id: string, formData: FormData) {
  const supabase = createServiceClient();

  const qualifications = formData.getAll("qualifications[]") as string[];
  const languages = formData.getAll("languages[]") as string[];
  const is_verified = formData.get("is_verified") === "true";

  const payload = {
    full_name: formData.get("full_name") as string,
    specialty: formData.get("specialty") as string,
    city_id: formData.get("city_id") as string,
    experience_years: formData.get("experience_years") ? parseInt(formData.get("experience_years") as string) : null,
    pmdc_number: (formData.get("pmdc_number") as string) || null,
    photo_url: (formData.get("photo_url") as string) || null,
    is_verified,
    qualifications,
    languages,
  };

  // Get existing doctor to check user_id
  const { data: existingDoc } = await supabase.from("doctors").select("user_id, is_verified").eq("id", id).single();

  const { error } = await supabase.from("doctors").update(payload).eq("id", id);
  if (error) return { error: error.message };

  // Grant role if verified and user_id exists
  if (is_verified && existingDoc?.user_id && !existingDoc.is_verified) {
    await supabase.from("user_roles").upsert({
      user_id: existingDoc.user_id,
      role: "doctor_admin"
    }, { onConflict: "user_id" });
  }

  revalidatePath("/admin/doctors");
  revalidatePath("/admin/profile");
  return { success: true };
}

export async function deleteDoctor(id: string) {
  const supabase = createServiceClient();
  const { error } = await supabase.from("doctors").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/doctors");
  redirect("/admin/doctors?success=deleted");
}

// ── Schedules ─────────────────────────────────────────────────────────────────

export type ActionResponse = { success?: boolean; error?: string };

export async function createSchedule(formData: FormData): Promise<ActionResponse> {
  try {
    const supabase = createServiceClient();
    
    const scheduleData = {
      doctor_id: formData.get("doctor_id") as string,
      clinic_name: formData.get("clinic_name") as string,
      address: formData.get("address") as string,
      day_of_week: parseInt(formData.get("day_of_week") as string),
      start_time: formData.get("start_time") as string,
      end_time: formData.get("end_time") as string,
      slot_type: formData.get("slot_type") as string,
      is_active: formData.get("is_active") === "true",
    };

    const { error } = await supabase.from("doctor_schedules").insert(scheduleData);
    if (error) return { error: error.message };

    revalidatePath("/admin/schedules");
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function updateSchedule(id: string, formData: FormData): Promise<ActionResponse> {
  try {
    const supabase = createServiceClient();
    
    const scheduleData = {
      doctor_id: formData.get("doctor_id") as string,
      clinic_name: formData.get("clinic_name") as string,
      address: formData.get("address") as string,
      day_of_week: parseInt(formData.get("day_of_week") as string),
      start_time: formData.get("start_time") as string,
      end_time: formData.get("end_time") as string,
      slot_type: formData.get("slot_type") as string,
      is_active: formData.get("is_active") === "true",
    };

    const { error } = await supabase.from("doctor_schedules").update(scheduleData).eq("id", id);
    if (error) return { error: error.message };

    revalidatePath("/admin/schedules");
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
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

// ── Admin User Roles (super_admin only) ──────────────────────────────────────

export async function assignAdminRole(formData: FormData): Promise<void> {
  const supabase = createServiceClient();

  const email = formData.get("email") as string;
  const role = formData.get("role") as string;

  if (!email || !role) {
    redirect("/admin/users?error=" + encodeURIComponent("Email aur role zaroori hain."));
  }

  // 1. Get user ID from Auth (Admin API requires service role)
  const { data: usersData, error: usersError } = await supabase.auth.admin.listUsers();
  if (usersError || !usersData?.users) {
    redirect("/admin/users?error=" + encodeURIComponent("Users fetch karne mein masla hua."));
  }

  const user = usersData.users.find(u => u.email === email);
  if (!user) {
    redirect("/admin/users?error=" + encodeURIComponent("User nahi mila. Pehle signup zaroori hai."));
  }

  // 2. Upsert role
  const { error } = await supabase.from("user_roles").upsert({
    user_id: user.id,
    role,
  }, { onConflict: "user_id" });

  if (error) {
    redirect("/admin/users?error=" + encodeURIComponent(error.message));
  }

  revalidatePath("/admin/users");
  redirect("/admin/users?success=added");
}

export async function removeAdminRole(userId: string): Promise<void> {
  const supabase = createServiceClient();
  const { error } = await supabase.from("user_roles").delete().eq("user_id", userId);
  if (error) {
    redirect("/admin/users?error=" + encodeURIComponent(error.message));
  }
  revalidatePath("/admin/users");
  redirect("/admin/users?success=deleted");
}

