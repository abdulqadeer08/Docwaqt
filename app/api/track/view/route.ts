import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { doctor_id } = await request.json();

    if (!doctor_id) {
      return NextResponse.json({ error: "doctor_id is required" }, { status: 400 });
    }

    const supabase = await createClient();
    
    // Use headers to get viewer IP or just log as anonymous
    const viewer_ip = request.headers.get("x-forwarded-for") || "unknown";

    const { error } = await supabase
      .from("profile_views")
      .insert([
        {
          doctor_id,
          viewer_ip,
        }
      ]);

    if (error) {
      console.error("Error logging profile view:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
