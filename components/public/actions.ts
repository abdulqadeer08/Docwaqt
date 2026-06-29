"use server";

import { createServiceClient } from "@/lib/supabase/server";

export async function submitReview(formData: FormData) {
  const supabase = createServiceClient();
  
  const payload = {
    doctor_id: formData.get("doctor_id") as string,
    rating: parseInt(formData.get("rating") as string),
    comment: (formData.get("comment") as string) || null,
    is_approved: false, // Default to false
  };

  const { error } = await supabase.from("reviews").insert(payload);
  
  if (error) {
    return { error: error.message };
  }
  return { success: true };
}
