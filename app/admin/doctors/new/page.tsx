import { createClient } from "@/lib/supabase/server";
import { DoctorForm } from "@/components/admin/DoctorForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Naya Doctor — Admin" };

export default async function NewDoctorPage() {
  const supabase = await createClient();

  // Cities fetch karo for dropdown
  const { data: cities } = await supabase
    .from("cities")
    .select("id, name_en")
    .order("name_en");

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <a href="/admin/doctors" className="hover:text-[#1A6B3C] transition-colors">
            Doctors
          </a>
          <span>/</span>
          <span className="text-gray-900 font-medium">Naya Doctor</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Naya Doctor Add Karein</h1>
        <p className="text-sm text-gray-500 mt-1">
          Doctor ki poori details bharein — sab required hain * se marked.
        </p>
      </div>

      <DoctorForm cities={cities ?? []} mode="create" />
    </div>
  );
}
