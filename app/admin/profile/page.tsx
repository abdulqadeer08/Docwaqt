import { createClient } from "@/lib/supabase/server";
import { DoctorForm } from "@/components/admin/DoctorForm";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Profile — Admin" };

export default async function DoctorProfilePage() {
  const session = await getSession();
  
  // Only doctor_admin should access this page
  if (session?.role !== "doctor_admin") {
    redirect("/admin/dashboard");
  }

  const supabase = await createClient();

  // Fetch the doctor record that belongs to this auth user
  const { data: doctor, error: doctorError } = await supabase
    .from("doctors")
    .select("*")
    .eq("user_id", session.id)
    .single();

  if (doctorError || !doctor) {
    // If somehow doctor doesn't exist for this user, they shouldn't be here
    redirect("/admin/dashboard?error=doctor_not_found");
  }

  const { data: cities } = await supabase
    .from("cities")
    .select("id, name_en")
    .order("name_en")
    .range(0, 999);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <a href="/admin/dashboard" className="hover:text-[#1A6B3C] transition-colors">
            Dashboard
          </a>
          <span>/</span>
          <span className="text-gray-900 font-medium">My Profile</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-sm text-gray-500 mt-1">
          Update your details and clinic information.
        </p>
      </div>

      <DoctorForm
        cities={cities ?? []}
        mode="edit"
        initialData={doctor}
        isSuperAdmin={false}
      />
    </div>
  );
}
