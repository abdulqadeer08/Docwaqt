import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deleteDoctor } from "@/app/admin/actions";
import { SuccessBanner } from "@/components/admin/SuccessBanner";
import { Suspense } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Doctors — Admin" };

export default async function AdminDoctorsPage() {
  const supabase = await createClient();
  const { data: doctors, error } = await supabase
    .from("doctors")
    .select("id, full_name, specialty, experience_years, pmdc_number, is_verified, avg_rating, created_at, city:cities(name_en)")
    .order("created_at", { ascending: false });

  const verified = doctors?.filter(d => d.is_verified).length ?? 0;
  const pending = (doctors?.length ?? 0) - verified;

  return (
    <div className="space-y-6">
      <Suspense fallback={null}><SuccessBanner /></Suspense>
      <div className="relative overflow-hidden rounded-2xl p-6 md:p-8" style={{ background: "linear-gradient(135deg, rgba(26,107,60,0.25) 0%, rgba(5,14,26,0.4) 60%)", border: "1px solid rgba(26,107,60,0.3)", backdropFilter: "blur(20px)" }}>
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full" style={{ background: "radial-gradient(circle, rgba(26,107,60,0.3) 0%, transparent 70%)", transform: "translate(30%, -40%)" }} />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-emerald-400 text-xs font-bold tracking-widest uppercase mb-2">Healthcare Management</p>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Doctors</h1>
            <div className="flex items-center gap-4 mt-3">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-white/60"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />{verified} Verified</span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-white/60"><span className="w-2 h-2 rounded-full bg-amber-400" />{pending} Pending</span>
              <span className="text-xs text-white/40">·</span>
              <span className="text-xs font-semibold text-white/60">{doctors?.length ?? 0} Total</span>
            </div>
          </div>
          <Link href="/admin/doctors/new" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0" style={{ background: "linear-gradient(135deg, #16a34a, #15803d)", boxShadow: "0 0 20px rgba(22,163,74,0.3)" }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
            Add New Doctor
          </Link>
        </div>
      </div>
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(20px)" }}>
        {error ? (
          <div className="p-8 text-center text-red-400 text-sm">Error: {error.message}</div>
        ) : !doctors || doctors.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center" style={{ background: "rgba(26,107,60,0.15)", border: "1px solid rgba(26,107,60,0.3)" }}>
              <svg className="w-10 h-10 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No doctors yet</h3>
            <p className="text-white/50 text-sm mb-8">Add your first healthcare professional to get started.</p>
            <Link href="/admin/doctors/new" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white" style={{ background: "linear-gradient(135deg, #16a34a, #15803d)" }}>Add Doctor</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <tr>
                  {["Doctor", "Specialty", "City", "Rating", "Status", "Added", ""].map((h) => (
                    <th key={h} className={`py-4 font-bold text-[10px] uppercase tracking-widest text-white/30 ${h === "" ? "text-right pr-6" : "text-left"} ${h === "Doctor" ? "pl-6" : "pl-4"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {doctors.map((doc, i) => (
                  <tr key={doc.id} className="group transition-colors hover:bg-white/[0.03]" style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.04)" : undefined }}>
                    <td className="pl-6 pr-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-emerald-300 font-bold flex-shrink-0" style={{ background: "rgba(26,107,60,0.25)", border: "1px solid rgba(26,107,60,0.4)" }}>{doc.full_name.charAt(0)}</div>
                        <div>
                          <p className="font-semibold text-white">{doc.full_name}</p>
                          {doc.pmdc_number && <p className="text-[10px] text-white/40 mt-0.5 tracking-wider uppercase">PMDC: {doc.pmdc_number}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-white/60">{doc.specialty}</td>
                    <td className="px-4 py-4 text-white/60">{(doc.city as any)?.name_en ?? "—"}</td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 bg-amber-400/10 px-2.5 py-1 rounded-lg border border-amber-400/20">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                        {Number(doc.avg_rating).toFixed(1)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {doc.is_verified ? (
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-300 bg-emerald-400/10 px-3 py-1.5 rounded-full border border-emerald-400/20"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />VERIFIED</span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-300 bg-amber-400/10 px-3 py-1.5 rounded-full border border-amber-400/20"><span className="w-1.5 h-1.5 rounded-full bg-amber-400" />PENDING</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-white/30 text-[11px]">{formatDate(doc.created_at)}</td>
                    <td className="pr-6 pl-4 py-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`/admin/doctors/${doc.id}/edit`} className="p-2 rounded-lg text-white/40 hover:text-blue-400 transition-colors" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }} title="Edit">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </Link>
                        <DeleteButton action={deleteDoctor.bind(null, doc.id)} confirmMessage={`Delete "${doc.full_name}"? This cannot be undone.`} />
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