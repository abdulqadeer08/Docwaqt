import { createClient } from "@/lib/supabase/server";
import { HospitalForm } from "@/components/admin/HospitalForm";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Naya Hospital — Admin" };

export default async function NewHospitalPage() {
  const supabase = await createClient();
  const { data: cities } = await supabase.from("cities").select("id, name_en").order("name_en");
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <a href="/admin/hospitals" className="hover:text-[#1A6B3C] transition-colors">Hospitals</a>
          <span>/</span>
          <span className="text-gray-900 font-medium">Naya Hospital</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Naya Hospital Add Karein</h1>
        <p className="text-sm text-gray-500 mt-1">Hospital ki details bharein.</p>
      </div>
      <HospitalForm cities={cities ?? []} mode="create" />
    </div>
  );
}
