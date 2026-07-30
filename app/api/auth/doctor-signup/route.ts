import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, full_name, specialty, pmdc_number, city_id, custom_city_name, request_message } = body;

    if (!email || !password || !full_name || !specialty || !pmdc_number || (!city_id && !custom_city_name)) {
      return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
    }

    const supabase = createServiceClient();

    // Resolve city_id if "other" / custom_city_name is provided
    let finalCityId = city_id;
    if (city_id === "other" && custom_city_name && custom_city_name.trim()) {
      const trimmed = custom_city_name.trim();
      const { data: existing } = await supabase.from("cities").select("id").ilike("name_en", trimmed).limit(1);
      if (existing && existing.length > 0) {
        finalCityId = existing[0].id;
      } else {
        const { data: newCity, error: cityError } = await supabase.from("cities").insert([{ name_en: trimmed }]).select("id").single();
        if (cityError || !newCity) {
          return NextResponse.json({ error: "Failed to add custom city. Please try again." }, { status: 400 });
        }
        finalCityId = newCity.id;
      }
    }

    if (!finalCityId || finalCityId === "other") {
      return NextResponse.json({ error: "Please select or type a valid city name." }, { status: 400 });
    }

    // 1. Create User in Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto confirm for now
      user_metadata: { full_name }
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    const userId = authData.user.id;

    // 2. Insert into doctors table
    const { error: doctorError } = await supabase.from("doctors").insert({
      user_id: userId,
      full_name,
      specialty,
      pmdc_number,
      city_id: finalCityId,
      request_message,
      is_verified: false
    });

    if (doctorError) {
      // Rollback user creation if doctor insertion fails
      await supabase.auth.admin.deleteUser(userId);
      
      if (doctorError.message.includes("pmdc_number")) {
        return NextResponse.json({ error: "This PMDC number is already registered." }, { status: 400 });
      }
      return NextResponse.json({ error: doctorError.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Doctor account created and pending approval." });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || "A server error occurred." }, { status: 500 });
  }
}
