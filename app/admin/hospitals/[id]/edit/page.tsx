import { createClient } from "@/lib/supabase/server";
import { HospitalForm } from "@/components/admin/HospitalForm";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Hospital Edit — Admin" };

export default async function EditHospitalPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const [{ data: hospital }, { data: cities }] = await Promise.all([
    supabase.from("hospitals").select("*").eq("id", params.id).single(),
    supabase.from("cities").select("id, name_en").order("name_en"),
  ]);
  if (!hospital) notFound();
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <a href="/admin/hospitals" className="hover:text-[#1A6B3C] transition-colors">Hospitals</a>
          <span>/</span>
          <span className="text-gray-900 font-medium">Edit: {hospital.name}</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Hospital Edit Karein</h1>
      </div>
      <HospitalForm cities={cities ?? []} mode="edit" initialData={hospital} />
    </div>
  );
}
