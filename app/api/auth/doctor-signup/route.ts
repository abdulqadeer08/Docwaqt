import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, full_name, specialty, pmdc_number, city_id, request_message } = body;

    if (!email || !password || !full_name || !specialty || !pmdc_number || !city_id) {
      return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
    }

    const supabase = createServiceClient();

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
      city_id,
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
