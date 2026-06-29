import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Doctors — Admin" };

export default async function AdminDoctorsPage() {
  const supabase = await createClient();

  const { data: doctors, error } = await supabase
    .from("doctors")
    .select("id, full_name, specialty, experience_years, pmdc_number, is_verified, avg_rating, created_at, city:cities(name_en)")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {doctors?.length ?? 0} total doctors registered
          </p>
        </div>
        <Link
          href="/admin/doctors/new"
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Naya Doctor Add Karein
        </Link>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {error ? (
          <div className="p-8 text-center text-red-500 text-sm">
            Data load karne mein masla hua: {error.message}
          </div>
        ) : !doctors || doctors.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h3 className="text-gray-700 font-semibold mb-1">Koi doctor nahi hai abhi</h3>
            <p className="text-gray-400 text-sm mb-4">Pehla doctor add karein</p>
            <Link href="/admin/doctors/new" className="btn-primary text-sm">
              Doctor Add Karein
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Doctor</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Specialty</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">City</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Rating</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Added</th>
                  <th className="text-right px-5 py-3.5 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {doctors.map((doc) => (
                  <tr key={doc.id} className="table-row-hover">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {doc.full_name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{doc.full_name}</p>
                          {doc.pmdc_number && (
                            <p className="text-xs text-gray-400">PMDC: {doc.pmdc_number}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{doc.specialty}</td>
                    <td className="px-5 py-4 text-gray-600">
                      {(doc.city as any)?.name_en ?? "—"}
                    </td>
                    <td className="px-5 py-4">
                      <span className="flex items-center gap-1 text-amber-600 font-medium">
                        ⭐ {Number(doc.avg_rating).toFixed(1)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {doc.is_verified ? (
                        <span className="badge-success">✓ Verified</span>
                      ) : (
                        <span className="badge-warning">Pending</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-gray-400 text-xs">
                      {formatDate(doc.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/doctors/${doc.id}/edit`}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-[#1A6B3C] hover:bg-emerald-50 transition-colors"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </Link>
                        <Link
                          href={`/admin/doctors/${doc.id}/delete`}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
