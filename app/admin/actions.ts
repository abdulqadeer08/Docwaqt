"use server";

import { createServiceClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";



// ── Helper to resolve city_id (or create custom city if selected) ──
async function resolveCityId(supabase: any, rawCityId: string, customCityName?: string): Promise<string> {
  if (rawCityId === "other" && customCityName && customCityName.trim()) {
    const trimmed = customCityName.trim();
    // Check if city already exists (case-insensitive)
    const { data: existing } = await supabase
      .from("cities")
      .select("id")
      .ilike("name_en", trimmed)
      .limit(1);

    if (existing && existing.length > 0) {
      return existing[0].id;
    }

    // Insert new custom city
    const { data: newCity, error } = await supabase
      .from("cities")
      .insert([{ name_en: trimmed }])
      .select("id")
      .single();

    if (error || !newCity) {
      throw new Error(error?.message || "Failed to add new city.");
    }
    return newCity.id;
  }
  return rawCityId;
}

export async function createDoctor(formData: FormData) {
  const supabase = createServiceClient();

  const qualifications = formData.getAll("qualifications[]") as string[];
  const languages = formData.getAll("languages[]") as string[];

  try {
    const rawCityId = formData.get("city_id") as string;
    const customCityName = formData.get("custom_city_name") as string;
    const resolvedCityId = await resolveCityId(supabase, rawCityId, customCityName);

    const payload = {
      full_name: formData.get("full_name") as string,
      specialty: formData.get("specialty") as string,
      city_id: resolvedCityId,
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
    revalidatePath("/search");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to create doctor." };
  }
}

export async function updateDoctor(id: string, formData: FormData) {
  const supabase = createServiceClient();

  const qualifications = formData.getAll("qualifications[]") as string[];
  const languages = formData.getAll("languages[]") as string[];
  const is_verified = formData.get("is_verified") === "true";

  try {
    const rawCityId = formData.get("city_id") as string;
    const customCityName = formData.get("custom_city_name") as string;
    const resolvedCityId = await resolveCityId(supabase, rawCityId, customCityName);

    const payload = {
      full_name: formData.get("full_name") as string,
      specialty: formData.get("specialty") as string,
      city_id: resolvedCityId,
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
    revalidatePath("/search");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to update doctor." };
  }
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

export async function saveWeeklySchedule(formData: FormData): Promise<ActionResponse> {
  try {
    const supabase = createServiceClient();
    
    const payloadStr = formData.get("payload") as string;
    if (!payloadStr) return { error: "Missing payload" };
    
    const { doctor_id, clinic_name, old_clinic_name, address, days } = JSON.parse(payloadStr);

    // If clinic_name changed, we need to update all schedules for this doctor at the old clinic first
    if (old_clinic_name && old_clinic_name !== clinic_name) {
      const { error: renameError } = await supabase
        .from("doctor_schedules")
        .update({ clinic_name, address })
        .eq("doctor_id", doctor_id)
        .eq("clinic_name", old_clinic_name);
        
      if (renameError) return { error: renameError.message };
    }

    for (const day of days) {
      if (day.id) {
        if (!day.is_active) {
          // Delete it
          await supabase.from("doctor_schedules").delete().eq("id", day.id);
        } else {
          // Update it
          await supabase.from("doctor_schedules").update({
            day_of_week: day.day_of_week,
            start_time: day.start_time,
            end_time: day.end_time,
            slot_type: day.slot_type,
            clinic_name,
            address
          }).eq("id", day.id);
        }
      } else {
        if (day.is_active) {
          // Insert new
          await supabase.from("doctor_schedules").insert({
            doctor_id,
            clinic_name,
            address,
            day_of_week: day.day_of_week,
            start_time: day.start_time,
            end_time: day.end_time,
            slot_type: day.slot_type,
            is_active: true
          });
        }
      }
    }

    revalidatePath("/admin/schedules");
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function deleteWeeklySchedule(formData: FormData): Promise<ActionResponse> {
  try {
    const supabase = createServiceClient();
    const doctor_id = formData.get("doctor_id") as string;
    const clinic_name = formData.get("clinic_name") as string;

    const { error } = await supabase
      .from("doctor_schedules")
      .delete()
      .eq("doctor_id", doctor_id)
      .eq("clinic_name", clinic_name);

    if (error) return { error: error.message };

    revalidatePath("/admin/schedules");
    redirect("/admin/schedules?success=deleted");
  } catch (err: any) {
    return { error: err.message };
  }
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

