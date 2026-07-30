import { createClient } from "@/lib/supabase/server";
import { DoctorForm } from "@/components/admin/DoctorForm";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Doctor Edit — Admin" };

export default async function EditDoctorPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const [{ data: doctor }, { data: cities }] = await Promise.all([
    supabase
      .from("doctors")
      .select("*")
      .eq("id", params.id)
      .single(),
    supabase
      .from("cities")
      .select("id, name_en")
      .order("name_en")
      .range(0, 999),
  ]);

  if (!doctor) notFound();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <a href="/admin/doctors" className="hover:text-[#1A6B3C] transition-colors">
            Doctors
          </a>
          <span>/</span>
          <span className="text-gray-900 font-medium">Edit: {doctor.full_name}</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Doctor</h1>
        <p className="text-sm text-gray-500 mt-1">
          Update doctor details.
        </p>
      </div>

      <DoctorForm
        cities={cities ?? []}
        mode="edit"
        initialData={doctor}
      />
    </div>
  );
}
