"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  Eye, EyeOff, ArrowRight, Shield, CheckCircle2, Star,
  User, Stethoscope, Mail, Lock, FileText, MapPin, MessageSquare,
} from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  const [userType,        setUserType]        = useState<"patient" | "doctor">("patient");
  const [fullName,        setFullName]        = useState("");
  const [email,           setEmail]           = useState("");
  const [password,        setPassword]        = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [specialty,       setSpecialty]       = useState("");
  const [pmdcNumber,      setPmdcNumber]      = useState("");
  const [cityId,          setCityId]          = useState("");
  const [requestMessage,  setRequestMessage]  = useState("");
  const [cities,          setCities]          = useState<{ id: string; name_en: string }[]>([]);
  const [showPassword,    setShowPassword]    = useState(false);
  const [showConfirm,     setShowConfirm]     = useState(false);
  const [loading,         setLoading]         = useState(false);
  const [error,           setError]           = useState<string | null>(null);

  useEffect(() => {
    const fetchCities = async () => {
      const supabase = createClient();
      const { data } = await supabase.from("cities").select("id, name_en").order("name_en");
      if (data) setCities(data);
    };
    fetchCities();
  }, []);

  // Password strength
  const getPasswordStrength = (pass: string) => {
    if (pass.length === 0) return { score: 0, label: "", color: "" };
    if (pass.length < 6) return { score: 1, label: "Too short", color: "bg-red-500" };
    if (pass.length < 8) return { score: 2, label: "Weak", color: "bg-orange-500" };
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass) && pass.length >= 8)
      return { score: 4, label: "Strong", color: "bg-emerald-500" };
    return { score: 3, label: "Fair", color: "bg-yellow-500" };
  };

  const strength = getPasswordStrength(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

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
          options: { data: { full_name: fullName.trim() } },
        });
        if (authError) {
          setError(authError.message.includes("User already registered")
            ? "This email is already registered."
            : authError.message);
          setLoading(false);
          return;
        }
        if (data.user) router.push("/login?message=signup_success");
      } else {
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
            request_message: requestMessage.trim(),
          }),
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
    <div className="min-h-screen flex">

      {/* ── Left: Brand Panel ── */}
      <div
        className="hidden lg:flex lg:w-[40%] relative flex-col justify-between p-12 overflow-hidden"
        style={{ background: "linear-gradient(145deg, #062619 0%, #0F5C34 55%, #0D9488 100%)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <Link href="/" className="relative z-10 flex items-center gap-3 group w-fit">
          <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center
                          group-hover:bg-white/25 transition-all">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-3-3v6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <div className="font-bold text-white text-lg">DoctorWaqt</div>
            <div className="font-urdu text-white/60 text-[10px]">سہی ڈاکٹر، سہی وقت</div>
          </div>
        </Link>

        <div className="relative z-10">
          <h2 className="text-4xl font-bold text-white leading-tight mb-5">
            Join Pakistan&apos;s<br />
            <span className="text-[#F59E0B]">Largest Health</span><br />
            Platform
          </h2>
          <p className="text-white/70 text-base leading-relaxed mb-8">
            Whether you&apos;re a patient or a healthcare professional — DoctorWaqt
            makes healthcare more accessible.
          </p>

          <div className="space-y-3">
            {[
              { icon: Shield,       text: "Completely Free to Join" },
              { icon: CheckCircle2, text: "Secure & Private" },
              { icon: Star,         text: "Trusted by 50,000+ Users" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-white/80 text-sm">
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-3.5 h-3.5 text-[#F59E0B]" />
                </div>
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-white/40 text-xs">
          © {new Date().getFullYear()} DoctorWaqt. Trusted healthcare in Pakistan.
        </p>
      </div>

      {/* ── Right: Form Panel ── */}
      <div className="flex-1 flex items-start justify-center px-6 py-10 bg-[#F8FAFC] overflow-y-auto">
        <div className="w-full max-w-md animate-fade-in-up">

          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow"
                   style={{ background: "linear-gradient(135deg, #0F5C34, #1A7A48)" }}>
                <span className="text-white text-lg font-bold">D</span>
              </div>
              <span className="text-xl font-bold text-[#0F172A]">
                Doctor<span className="text-[#0F5C34]">Waqt</span>
              </span>
            </Link>
          </div>

          <div className="mb-6">
            <h1 className="text-3xl font-bold text-[#0F172A] mb-1.5">Create Account</h1>
            <p className="text-[#64748B] text-sm">Join today — completely free!</p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-7"
               style={{ boxShadow: "0 4px 24px rgba(15,92,52,0.07)" }}>

            {/* User Type Toggle */}
            <div className="flex bg-[#F1F5F9] p-1 rounded-xl mb-6 gap-1">
              {([
                { type: "patient", icon: User,        label: "I am a Patient" },
                { type: "doctor",  icon: Stethoscope, label: "I am a Doctor" },
              ] as const).map(({ type, icon: Icon, label }) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setUserType(type)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold
                              rounded-lg transition-all duration-200 ${
                    userType === type
                      ? "bg-white text-[#0F172A] shadow-sm border border-[#E2E8F0]"
                      : "text-[#64748B] hover:text-[#334155]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div className="mb-5 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700
                              rounded-xl px-4 py-3.5 text-sm">
                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSignup} className="space-y-4">

              {/* Full Name */}
              <div>
                <label className="block text-sm font-semibold text-[#334155] mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="text" required value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={userType === "doctor" ? "Dr. Ahmed Ali" : "Ahmed Ali"}
                    className="input-base pl-10" disabled={loading}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-[#334155] mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="email" required value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="input-base pl-10" disabled={loading}
                  />
                </div>
              </div>

              {/* Doctor-specific fields */}
              {userType === "doctor" && (
                <div className="space-y-4 py-4 px-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
                  <p className="text-xs font-semibold text-[#0F5C34] uppercase tracking-wider">
                    Doctor Information
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-[#334155] mb-1.5">
                        Specialty <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                        <input
                          type="text" required value={specialty}
                          onChange={(e) => setSpecialty(e.target.value)}
                          placeholder="Cardiologist"
                          className="input-base pl-9 text-xs" disabled={loading}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#334155] mb-1.5">
                        PMDC No. <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                        <input
                          type="text" required value={pmdcNumber}
                          onChange={(e) => setPmdcNumber(e.target.value)}
                          placeholder="12345-S"
                          className="input-base pl-9 text-xs" disabled={loading}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#334155] mb-1.5">
                      City <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                      <select
                        value={cityId} onChange={(e) => setCityId(e.target.value)}
                        required className="input-base pl-9 appearance-none" disabled={loading}
                      >
                        <option value="">— Select City —</option>
                        {cities.map((c) => (
                          <option key={c.id} value={c.id}>{c.name_en}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#334155] mb-1.5">
                      Message for Admin <span className="text-[#94A3B8] font-normal">(Optional)</span>
                    </label>
                    <div className="relative">
                      <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-[#94A3B8]" />
                      <textarea
                        rows={2} value={requestMessage}
                        onChange={(e) => setRequestMessage(e.target.value)}
                        placeholder="Briefly describe your experience or clinic..."
                        className="input-base pl-9 resize-none" disabled={loading}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-[#334155] mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type={showPassword ? "text" : "password"} required value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="input-base pl-10 pr-11" disabled={loading}
                  />
                  <button
                    type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {password.length > 0 && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                            i <= strength.score ? strength.color : "bg-[#E2E8F0]"
                          }`}
                        />
                      ))}
                    </div>
                    <p className={`text-xs font-medium ${
                      strength.score <= 1 ? "text-red-500"
                      : strength.score <= 2 ? "text-orange-500"
                      : strength.score <= 3 ? "text-yellow-600"
                      : "text-emerald-600"
                    }`}>
                      {strength.label}
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-[#334155] mb-1.5">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type={showConfirm ? "text" : "password"} required value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Type password again"
                    className={`input-base pl-10 pr-11 ${
                      passwordsMismatch ? "border-red-300 focus:border-red-400 focus:ring-red-100" :
                      passwordsMatch    ? "border-emerald-300 focus:border-emerald-400 focus:ring-emerald-100" : ""
                    }`}
                    disabled={loading}
                  />
                  <button
                    type="button" onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  {passwordsMatch && (
                    <CheckCircle2 className="absolute right-9 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                  )}
                </div>
                {passwordsMismatch && (
                  <p className="mt-1 text-xs text-red-500">Passwords don&apos;t match</p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit" disabled={loading}
                className="btn-primary w-full py-3.5 text-base mt-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-[#64748B]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#0F5C34] hover:text-[#0A3E23] transition-colors hover:underline underline-offset-2"
              >
                Sign In
              </Link>
            </p>
          </div>

          <p className="mt-5 text-center text-xs text-[#94A3B8]">
            By creating an account, you agree to our{" "}
            <Link href="/terms" className="underline hover:text-[#64748B]">Terms</Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline hover:text-[#64748B]">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
