import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { activity_type, metadata } = await request.json();

    if (!activity_type) {
      return NextResponse.json({ error: "activity_type is required" }, { status: 400 });
    }

    const supabase = await createClient();
    
    const { error } = await supabase
      .from("platform_activity")
      .insert([
        {
          activity_type,
          metadata: metadata || {},
        }
      ]);

    if (error) {
      console.error("Error logging platform activity:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
