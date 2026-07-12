"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Shield, CheckCircle2, Star } from "lucide-react";

// ── Inner form ────────────────────────────────────────────────────────────────
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";

  const [email,        setEmail]        = useState("");
  const [password,     setPassword]     = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState<string | null>(null);
  const [successMsg,   setSuccessMsg]   = useState<string | null>(null);

  useEffect(() => {
    const msg = searchParams.get("message");
    if (msg === "signup_success") {
      setSuccessMsg("Account created successfully! You can now sign in.");
    } else if (msg === "doctor_pending") {
      setSuccessMsg(
        "Your account has been created and is pending approval. You can sign in once an admin approves it."
      );
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        if (authError.message.includes("Invalid login credentials")) {
          setError("Invalid email or password. Please try again.");
        } else if (authError.message.includes("Email not confirmed")) {
          setError("Please confirm your email address first. Check your inbox.");
        } else {
          setError(authError.message);
        }
        setLoading(false);
        return;
      }

      if (data.user) {
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", data.user.id)
          .single();

        router.refresh();
        if (roleData?.role) {
          router.push("/admin/dashboard");
        } else {
          router.push(redirectTo === "/admin/dashboard" ? "/" : redirectTo);
        }
      }
    } catch {
      setError("Something went wrong. Please check your internet connection.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-5">
      {/* Success alert */}
      {successMsg && (
        <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700
                        rounded-xl px-4 py-3.5 text-sm animate-slide-up">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Error alert */}
      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700
                        rounded-xl px-4 py-3.5 text-sm animate-slide-up">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-[#334155] mb-2">
          Email Address
        </label>
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#94A3B8]" />
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="input-base pl-10"
            disabled={loading}
          />
        </div>
      </div>

      {/* Password */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="password" className="block text-sm font-semibold text-[#334155]">
            Password
          </label>
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-[#0F5C34] hover:text-[#0A3E23] transition-colors"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#94A3B8]" />
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="input-base pl-10 pr-11"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors"
          >
            {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
          </button>
        </div>
      </div>

      {/* Submit */}
      <button
        id="login-submit-btn"
        type="submit"
        disabled={loading}
        className="btn-primary w-full py-3.5 text-base"
      >
        {loading ? (
          <>
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Signing in...
          </>
        ) : (
          <>
            Sign In
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </>
        )}
      </button>

      {/* Divider */}
      <div className="divider">
        <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">or</span>
      </div>

      {/* Signup Link */}
      <p className="text-center text-sm text-[#64748B]">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[#0F5C34] hover:text-[#0A3E23] transition-colors hover:underline underline-offset-2"
        >
          Create Account
        </Link>
      </p>
    </form>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function LoginPage() {
  return (
    <div className="min-h-screen flex">

      {/* ── Left: Brand Panel ── */}
      <div
        className="hidden lg:flex lg:w-[45%] xl:w-[42%] relative flex-col justify-between p-12 overflow-hidden"
        style={{ background: "linear-gradient(145deg, #062619 0%, #0F5C34 55%, #0D9488 100%)" }}
      >
        {/* Pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Top: Logo */}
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

        {/* Center: Main copy */}
        <div className="relative z-10">
          <h2 className="text-4xl font-bold text-white leading-tight mb-5">
            Your Health,<br />
            <span className="text-[#F59E0B]">Our Priority</span>
          </h2>
          <p className="text-white/70 text-base leading-relaxed mb-8">
            Connect with Pakistan&apos;s top-rated, verified doctors and get
            care when you need it.
          </p>

          {/* Trust badges */}
          <div className="space-y-3">
            {[
              { icon: Shield,       text: "500+ PMDC Verified Doctors" },
              { icon: CheckCircle2, text: "Real-time Schedule Access" },
              { icon: Star,         text: "4.9/5 from 12,000+ Patients" },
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

        {/* Bottom */}
        <p className="relative z-10 text-white/40 text-xs">
          © {new Date().getFullYear()} DoctorWaqt. Trusted healthcare in Pakistan.
        </p>
      </div>

      {/* ── Right: Form Panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-[#F8FAFC] overflow-y-auto">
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

          {/* Heading */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#0F172A] mb-1.5">Welcome back!</h1>
            <p className="text-[#64748B] text-sm">Sign in to access your account</p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8"
               style={{ boxShadow: "0 4px 24px rgba(15,92,52,0.07)" }}>
            <Suspense
              fallback={
                <div className="flex items-center justify-center h-64">
                  <svg className="animate-spin w-7 h-7 text-[#0F5C34]" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                </div>
              }
            >
              <LoginForm />
            </Suspense>
          </div>

          <p className="mt-6 text-center text-xs text-[#94A3B8]">
            By signing in, you agree to our{" "}
            <Link href="/terms" className="underline hover:text-[#64748B]">Terms</Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline hover:text-[#64748B]">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
