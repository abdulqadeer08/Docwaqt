import { createClient } from "@/lib/supabase/server";
import { DoctorForm } from "@/components/admin/DoctorForm";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "New Doctor — Admin" };

export default async function NewDoctorPage() {
  const supabase = await createClient();

  // Cities fetch karo for dropdown
  const { data: cities } = await supabase
    .from("cities")
    .select("id, name_en")
    .order("name_en")
    .range(0, 999);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <a href="/admin/doctors" className="hover:text-[#1A6B3C] transition-colors">
            Doctors
          </a>
          <span>/</span>
          <span className="text-gray-900 font-medium">New Doctor</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Add New Doctor</h1>
        <p className="text-sm text-gray-500 mt-1">
          Fill in the doctor's details — fields marked with * are required.
        </p>
      </div>

      <DoctorForm cities={cities ?? []} mode="create" />
    </div>
  );
}
