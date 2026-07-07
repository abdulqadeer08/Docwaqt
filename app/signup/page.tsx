"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();

  const [userType, setUserType] = useState<"patient" | "doctor">("patient");
  
  // Common fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Doctor specific fields
  const [specialty, setSpecialty] = useState("");
  const [pmdcNumber, setPmdcNumber] = useState("");
  const [cityId, setCityId] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [cities, setCities] = useState<{ id: string; name_en: string }[]>([]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCities = async () => {
      const supabase = createClient();
      const { data } = await supabase.from("cities").select("id, name_en").order("name_en");
      if (data) setCities(data);
    };
    fetchCities();
  }, []);

  // Password strength checker
  const getPasswordStrength = (pass: string) => {
    if (pass.length === 0) return { score: 0, label: "", color: "" };
    if (pass.length < 6) return { score: 1, label: "Weak", color: "bg-red-500" };
    if (pass.length < 8) return { score: 2, label: "Fair", color: "bg-yellow-500" };
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass) && pass.length >= 8)
      return { score: 3, label: "Strong", color: "bg-emerald-500" };
    return { score: 2, label: "Fair", color: "bg-yellow-500" };
  };

  const strength = getPasswordStrength(password);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!fullName.trim()) return setError("Please enter your full name.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirmPassword) return setError("Passwords do not match.");
    
    if (userType === "doctor") {
      if (!specialty.trim() || !pmdcNumber.trim() || !cityId) {
        return setError("All doctor information is required.");
      }
    }

    setLoading(true);

    try {
      if (userType === "patient") {
        const supabase = createClient();
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });

        if (authError) {
          setError(authError.message.includes("User already registered") ? "This email is already registered." : authError.message);
          setLoading(false);
          return;
        }

        if (data.user) {
          router.push("/login?message=signup_success");
        }
      } else {
        // Doctor Signup via API route
        const res = await fetch("/api/auth/doctor-signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            password,
            full_name: fullName.trim(),
            specialty: specialty.trim(),
            pmdc_number: pmdcNumber.trim(),
            city_id: cityId,
            request_message: requestMessage.trim()
          })
        });

        const data = await res.json();
        
        if (!res.ok) {
          setError(data.error || "Something went wrong.");
          setLoading(false);
          return;
        }

        router.push("/login?message=doctor_pending");
      }
    } catch {
      setError("Something went wrong. Please check your internet connection.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50 py-12 px-4 flex flex-col justify-center sm:px-6 lg:px-8">
      {/* Background decorative circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-teal-100 opacity-40 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-emerald-100 opacity-40 blur-3xl" />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1A6B3C] to-[#22875C] flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
              <span className="text-white text-xl font-bold">D</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">
              Doctor<span className="text-[#1A6B3C]">Waqt</span>
            </span>
          </Link>
          <h1 className="mt-6 text-3xl font-bold text-gray-900 animate-fade-in-up">Create Account</h1>
          <p className="mt-2 text-gray-500 text-sm animate-fade-in-up-delay-1">Join today — it's completely free!</p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/60 p-8 animate-fade-in-up-delay-2">
          
          {/* User Type Toggle */}
          <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => setUserType("patient")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${userType === "patient" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              I am a Patient
            </button>
            <button
              type="button"
              onClick={() => setUserType("doctor")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${userType === "doctor" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              I am a Doctor
            </button>
          </div>

          {error && (
            <div className="mb-5 flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
              <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            
            {/* Common Fields */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={userType === "doctor" ? "Dr. Ahmed Ali" : "Ahmed Ali"} className="input-base" disabled={loading} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className="input-base" disabled={loading} />
            </div>

            {/* Doctor Specific Fields */}
            {userType === "doctor" && (
              <div className="space-y-4 pt-2 pb-2 border-y border-gray-100">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Specialty <span className="text-red-500">*</span></label>
                    <input type="text" required value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="e.g. Cardiologist" className="input-base" disabled={loading} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">PMDC Number <span className="text-red-500">*</span></label>
                    <input type="text" required value={pmdcNumber} onChange={(e) => setPmdcNumber(e.target.value)} placeholder="12345-S" className="input-base" disabled={loading} />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">City <span className="text-red-500">*</span></label>
                  <select value={cityId} onChange={(e) => setCityId(e.target.value)} required className="input-base" disabled={loading}>
                    <option value="">— Select City —</option>
                    {cities.map(c => <option key={c.id} value={c.id}>{c.name_en}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Message for Admin (Optional)</label>
                  <textarea rows={2} value={requestMessage} onChange={(e) => setRequestMessage(e.target.value)} placeholder="Briefly describe your experience or clinic..." className="input-base resize-none" disabled={loading} />
                </div>
              </div>
            )}

            {/* Password Fields */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <input type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" className="input-base" disabled={loading} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
              <input type={showConfirmPassword ? "text" : "password"} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Type password again" className={`input-base ${confirmPassword && confirmPassword !== password ? "border-red-300 focus:border-red-500 focus:ring-red-200" : ""}`} disabled={loading} />
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary py-3 text-base font-semibold mt-6 relative overflow-hidden group">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating account...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Create Account
                  <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account? <Link href="/login" className="font-semibold text-[#1A6B3C] hover:text-[#155230] hover:underline underline-offset-2 transition-colors">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
