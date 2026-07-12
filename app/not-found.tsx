import Link from "next/link";
import { Search, Home, MapPin, Building2, Stethoscope } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4 pt-[68px]">
      <div className="text-center max-w-2xl animate-fade-in-up">
        {/* Illustration Area */}
        <div className="relative w-48 h-48 mx-auto mb-8">
          <div className="absolute inset-0 bg-emerald-100 rounded-full opacity-50 blur-2xl animate-pulse" />
          <div className="relative w-full h-full flex items-center justify-center">
            <span className="text-8xl font-black text-[#0F172A]">4</span>
            <div className="w-24 h-24 mx-2 rounded-full border-8 border-[#0F5C34] flex items-center justify-center bg-white shadow-lg relative overflow-hidden">
               <Stethoscope className="w-10 h-10 text-[#0F5C34] animate-pulse" />
            </div>
            <span className="text-8xl font-black text-[#0F172A]">4</span>
          </div>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold text-[#0F172A] mb-4">
          Oops! Page Not Found
        </h1>
        <p className="text-lg text-[#64748B] mb-8 leading-relaxed max-w-lg mx-auto">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>

        <div className="flex flex-wrap gap-4 justify-center mb-12">
          <Link href="/" className="btn-primary">
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
          <Link href="/search" className="btn-secondary">
            <Search className="w-4 h-4" />
            Find a Doctor
          </Link>
        </div>

        {/* Quick Links Section */}
        <div className="border-t border-[#E2E8F0] pt-8 mt-8 w-full max-w-md mx-auto">
          <p className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-6">
            Helpful Links
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Link 
              href="/search?available_now=true" 
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#0F5C34]/30 hover:shadow-sm transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                <Search className="w-5 h-5 text-[#0F5C34]" />
              </div>
              <span className="text-sm font-medium text-[#334155] group-hover:text-[#0F5C34]">Available Now</span>
            </Link>
            
            <Link 
              href="/hospitals" 
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#0F5C34]/30 hover:shadow-sm transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <Building2 className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-sm font-medium text-[#334155] group-hover:text-[#0F5C34]">Hospitals</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
