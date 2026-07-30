"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  Eye, EyeOff, Mail, Lock, ArrowRight, Shield, CheckCircle2, Star,
  User, Stethoscope, FileText, MapPin, MessageSquare, Search, Info
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";

// ── Auth Forms (Login & Signup Toggle) ────────────────────────────────────────────────
function AuthForms() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";
  const initialTab = searchParams.get("tab") === "signup" ? "signup" : "login";
  
  const { language } = useAuthStore();
  const isUr = language === "ur";

  const [activeTab, setActiveTab] = useState<"login" | "signup">(initialTab);

  // -- Login State --
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  
  // -- Signup State --
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupSpecialty, setSignupSpecialty] = useState("");
  const [signupPmdc, setSignupPmdc] = useState("");
  const [signupCityId, setSignupCityId] = useState("");
  const [signupCustomCityName, setSignupCustomCityName] = useState("");
  const [signupMessage, setSignupMessage] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirm, setSignupConfirm] = useState("");
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirm, setShowSignupConfirm] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);
  
  const [cities, setCities] = useState<{ id: string; name_en: string }[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchCities = async () => {
      const supabase = createClient();
      const { data } = await supabase.from("cities").select("id, name_en").order("name_en").range(0, 999);
      if (data) setCities(data);
    };
    fetchCities();

    const msg = searchParams.get("message");
    if (msg === "signup_success") {
      setSuccessMsg(isUr ? "اکاؤنٹ کامیابی سے بن گیا! اب آپ سائن ان کر سکتے ہیں۔" : "Account created successfully! You can now sign in.");
      setActiveTab("login");
    } else if (msg === "doctor_pending") {
      setSuccessMsg(isUr ? "آپ کا اکاؤنٹ بن گیا ہے اور منظوری کے لیے زیر التوا ہے۔ ایڈمن کی منظوری کے بعد آپ سائن ان کر سکتے ہیں۔" : "Your account has been created and is pending approval. You can sign in once an admin approves it.");
      setActiveTab("login");
    }
  }, [searchParams, isUr]);

  // Password strength
  const getPasswordStrength = (pass: string) => {
    if (pass.length === 0) return { score: 0, label: "", color: "" };
    if (pass.length < 6) return { score: 1, label: "Too short", color: "bg-red-500" };
    if (pass.length < 8) return { score: 2, label: "Weak", color: "bg-orange-500" };
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass) && pass.length >= 8)
      return { score: 4, label: "Strong", color: "bg-emerald-500" };
    return { score: 3, label: "Fair", color: "bg-yellow-500" };
  };

  const strength = getPasswordStrength(signupPassword);
  const passwordsMatch = signupConfirm.length > 0 && signupPassword === signupConfirm;
  const passwordsMismatch = signupConfirm.length > 0 && signupPassword !== signupConfirm;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (authError) {
        if (authError.message.includes("Invalid login credentials")) {
          setLoginError(isUr ? "ای میل یا پاس ورڈ غلط ہے۔ براہ کرم دوبارہ کوشش کریں۔" : "Invalid email or password. Please try again.");
        } else if (authError.message.includes("Email not confirmed")) {
          setLoginError(isUr ? "براہ کرم پہلے اپنا ای میل کنفرم کریں۔ اپنا ان باکس چیک کریں۔" : "Please confirm your email address first. Check your inbox.");
        } else {
          setLoginError(authError.message);
        }
        setLoginLoading(false);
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
      setLoginError(isUr ? "کچھ غلط ہو گیا۔ براہ کرم اپنا انٹرنیٹ کنکشن چیک کریں۔" : "Something went wrong. Please check your internet connection.");
      setLoginLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);

    if (!signupName.trim()) return setSignupError("Please enter your full name.");
    if (signupPassword.length < 6) return setSignupError("Password must be at least 6 characters.");
    if (signupPassword !== signupConfirm) return setSignupError("Passwords do not match.");
    if (!signupSpecialty.trim() || !signupPmdc.trim() || !signupCityId) {
      return setSignupError("All doctor information is required.");
    }
    if (signupCityId === "other" && !signupCustomCityName.trim()) {
      return setSignupError("Please enter your city name.");
    }

    setSignupLoading(true);
    try {
      const res = await fetch("/api/auth/doctor-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: signupEmail.trim(),
          password: signupPassword,
          full_name: signupName.trim(),
          specialty: signupSpecialty.trim(),
          pmdc_number: signupPmdc.trim(),
          city_id: signupCityId,
          custom_city_name: signupCustomCityName.trim(),
          request_message: signupMessage.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSignupError(data.error || "Something went wrong.");
        setSignupLoading(false);
        return;
      }
      
      // Clear signup form and switch to login with success message
      setSignupName(""); setSignupEmail(""); setSignupPassword(""); setSignupConfirm("");
      setSignupSpecialty(""); setSignupPmdc(""); setSignupCityId(""); setSignupMessage("");
      
      router.push("/login?message=doctor_pending");
      setActiveTab("login");
      setSuccessMsg(isUr ? "آپ کا اکاؤنٹ بن گیا ہے اور منظوری کے لیے زیر التوا ہے۔" : "Account created and pending approval.");
      setSignupLoading(false);
    } catch {
      setSignupError("Something went wrong. Please check your internet connection.");
      setSignupLoading(false);
    }
  };

  return (
    <div className={cn("w-full", isUr && "direction-rtl")}>
      
      {/* Patient guidance banner */}
      <div className={cn("flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3.5 mb-6 animate-slide-up", isUr && "flex-row-reverse text-right")}>
        <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className={cn("text-sm text-blue-800 font-medium", isUr && "font-urdu text-base")}>
            {isUr ? "👋 ڈاکٹر تلاش کر رہے ہیں؟ آپ کو اکاؤنٹ کی ضرورت نہیں!" : "👋 Looking for a doctor? You don't need an account!"}
          </p>
          <Link href="/search" className={cn("inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-800 mt-1 transition-colors", isUr && "font-urdu text-base flex-row-reverse")}>
            <Search className="w-3.5 h-3.5" />
            {isUr ? "ابھی ڈاکٹر تلاش کریں →" : "Search Doctors Now →"}
          </Link>
        </div>
      </div>

      <div className={cn("mb-6 text-center lg:text-left", isUr && "lg:text-right")}>
        <h1 className={cn("text-2xl sm:text-3xl font-bold text-[#0F172A] mb-1.5", isUr && "font-urdu")}>
          {activeTab === "login" 
            ? (isUr ? "ڈاکٹر پورٹل" : "Doctor Portal") 
            : (isUr ? "اپنی پریکٹس رجسٹر کریں" : "Register Your Practice")}
        </h1>
        <p className={cn("text-[#64748B] text-sm", isUr && "font-urdu text-base")}>
          {activeTab === "login" 
            ? (isUr ? "یہ لاگ ان صرف ڈاکٹرز کے لیے ہے۔ مریض بغیر اکاؤنٹ کے ڈاکٹر تلاش کر سکتے ہیں۔" : "This login is for healthcare professionals. Patients can search doctors without an account.")
            : (isUr ? "بطور ڈاکٹر رجسٹر ہوں — ایڈمن کی منظوری کے بعد آپ کا اکاؤنٹ فعال ہو جائے گا" : "Register as a verified doctor — your account will be activated after admin approval")}
        </p>
      </div>

      {/* Toggle */}
      <div className="flex bg-[#F1F5F9] p-1.5 rounded-xl mb-6 gap-1 relative z-10">
        <button
          onClick={() => { setActiveTab("login"); setSuccessMsg(null); }}
          className={cn(
            "flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 relative",
            activeTab === "login"
              ? "bg-white text-[#0F5C34] shadow-sm border border-[#E2E8F0]"
              : "text-[#64748B] hover:text-[#334155] hover:bg-black/5"
          )}
        >
          {isUr ? "لاگ ان" : "Login"}
        </button>
        <button
          onClick={() => { setActiveTab("signup"); setSuccessMsg(null); }}
          className={cn(
            "flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 relative flex items-center justify-center gap-1.5",
            activeTab === "signup"
              ? "bg-white text-[#0F5C34] shadow-sm border border-[#E2E8F0]"
              : "text-[#64748B] hover:text-[#334155] hover:bg-black/5"
          )}
        >
          <Stethoscope className="w-3.5 h-3.5" />
          {isUr ? "نیا اکاؤنٹ (ڈاکٹرز)" : "Sign Up (Doctors)"}
        </button>
      </div>

      {/* Success alert */}
      {successMsg && activeTab === "login" && (
        <div className={cn("flex items-start gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3.5 text-sm mb-5 animate-slide-up", isUr && "font-urdu text-base")}>
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ===================== LOGIN FORM ===================== */}
      {activeTab === "login" && (
        <form onSubmit={handleLogin} className="space-y-5 animate-fade-in">
          
          {loginError && (
            <div className={cn("flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3.5 text-sm animate-slide-up", isUr && "font-urdu text-base")}>
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{loginError}</span>
            </div>
          )}

          <div className={cn(isUr && "text-right")}>
            <label className={cn("block text-sm font-semibold text-[#334155] mb-2", isUr && "font-urdu text-base")}>
              {isUr ? "ای میل ایڈریس" : "Email Address"}
            </label>
            <div className="relative">
              <Mail className={cn("absolute top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#94A3B8]", isUr ? "right-3.5" : "left-3.5")} />
              <input
                type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)}
                placeholder={isUr ? "آپ کا ای میل" : "you@email.com"}
                className={cn("input-base", isUr ? "pr-10 pl-4 text-right direction-ltr" : "pl-10")}
                disabled={loginLoading}
              />
            </div>
          </div>

          <div className={cn(isUr && "text-right")}>
            <div className={cn("flex items-center justify-between mb-2", isUr && "flex-row-reverse")}>
              <label className={cn("block text-sm font-semibold text-[#334155]", isUr && "font-urdu text-base")}>
                {isUr ? "پاس ورڈ" : "Password"}
              </label>
              <Link href="/forgot-password" className={cn("text-xs font-semibold text-[#0F5C34] hover:text-[#0A3E23] transition-colors", isUr && "font-urdu text-sm")}>
                {isUr ? "پاس ورڈ بھول گئے؟" : "Forgot password?"}
              </Link>
            </div>
            <div className="relative">
              <Lock className={cn("absolute top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#94A3B8]", isUr ? "right-3.5" : "left-3.5")} />
              <input
                type={showLoginPassword ? "text" : "password"} required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
                placeholder={isUr ? "اپنا پاس ورڈ درج کریں" : "Enter your password"}
                className={cn("input-base", isUr ? "pr-10 pl-11 text-right font-urdu" : "pl-10 pr-11")}
                disabled={loginLoading}
              />
              <button
                type="button" onClick={() => setShowLoginPassword(!showLoginPassword)}
                className={cn("absolute top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors", isUr ? "left-3" : "right-3")}
              >
                {showLoginPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loginLoading} className={cn("btn-primary w-full py-3.5 text-base flex justify-center items-center gap-2", isUr && "font-urdu text-xl flex-row-reverse")}>
            {loginLoading ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                {isUr ? "سائن ان ہو رہا ہے..." : "Signing in..."}
              </>
            ) : (
              <>
                {isUr ? "سائن ان کریں" : "Sign In"}
                {isUr ? <ArrowRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" /> : <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
              </>
            )}
          </button>
        </form>
      )}

      {/* ===================== SIGNUP FORM ===================== */}
      {activeTab === "signup" && (
        <form onSubmit={handleSignup} className="space-y-4 animate-fade-in">
          
          {signupError && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3.5 text-sm">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {signupError}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-[#334155] mb-1.5">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input type="text" required value={signupName} onChange={(e) => setSignupName(e.target.value)} placeholder="Dr. Ahmed Ali" className="input-base pl-10" disabled={signupLoading} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#334155] mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input type="email" required value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} placeholder="you@email.com" className="input-base pl-10" disabled={signupLoading} />
            </div>
          </div>

          {/* Doctor-specific fields */}
          <div className="space-y-4 py-4 px-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
            <p className="text-xs font-semibold text-[#0F5C34] uppercase tracking-wider">Doctor Information</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#334155] mb-1.5">Specialty <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input type="text" required value={signupSpecialty} onChange={(e) => setSignupSpecialty(e.target.value)} placeholder="Cardiologist" className="input-base pl-9 text-xs" disabled={signupLoading} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#334155] mb-1.5">PMDC No. <span className="text-red-500">*</span></label>
                <div className="relative">
                  <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input type="text" required value={signupPmdc} onChange={(e) => setSignupPmdc(e.target.value)} placeholder="12345-S" className="input-base pl-9 text-xs" disabled={signupLoading} />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#334155] mb-1.5">City <span className="text-red-500">*</span></label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <select value={signupCityId} onChange={(e) => setSignupCityId(e.target.value)} required className="input-base pl-9 appearance-none bg-white" disabled={signupLoading}>
                  <option value="">— Select City —</option>
                  {cities.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}
                  <option value="other">➕ Add Other City (شہر کا نام یہاں لکھیں)</option>
                </select>
              </div>
              {signupCityId === "other" && (
                <div className="mt-2">
                  <input
                    type="text"
                    required
                    value={signupCustomCityName}
                    onChange={(e) => setSignupCustomCityName(e.target.value)}
                    placeholder="Enter city name (e.g. Skardu, Hunza)"
                    className="input-base text-xs"
                    disabled={signupLoading}
                  />
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#334155] mb-1.5">Message for Admin <span className="text-[#94A3B8] font-normal">(Optional)</span></label>
              <div className="relative">
                <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-[#94A3B8]" />
                <textarea rows={2} value={signupMessage} onChange={(e) => setSignupMessage(e.target.value)} placeholder="Briefly describe your experience or clinic..." className="input-base pl-9 resize-none" disabled={signupLoading} />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#334155] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input type={showSignupPassword ? "text" : "password"} required value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} placeholder="At least 6 characters" className="input-base pl-10 pr-11" disabled={signupLoading} />
              <button type="button" onClick={() => setShowSignupPassword(!showSignupPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors">
                {showSignupPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {signupPassword.length > 0 && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= strength.score ? strength.color : "bg-[#E2E8F0]"}`} />
                  ))}
                </div>
                <p className={`text-xs font-medium ${strength.score <= 1 ? "text-red-500" : strength.score <= 2 ? "text-orange-500" : strength.score <= 3 ? "text-yellow-600" : "text-emerald-600"}`}>
                  {strength.label}
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#334155] mb-1.5">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input type={showSignupConfirm ? "text" : "password"} required value={signupConfirm} onChange={(e) => setSignupConfirm(e.target.value)} placeholder="Type password again" className={`input-base pl-10 pr-11 ${passwordsMismatch ? "border-red-300 focus:border-red-400 focus:ring-red-100" : passwordsMatch ? "border-emerald-300 focus:border-emerald-400 focus:ring-emerald-100" : ""}`} disabled={signupLoading} />
              <button type="button" onClick={() => setShowSignupConfirm(!showSignupConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors">
                {showSignupConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              {passwordsMatch && <CheckCircle2 className="absolute right-9 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />}
            </div>
            {passwordsMismatch && <p className="mt-1 text-xs text-red-500">Passwords don't match</p>}
          </div>

          <button type="submit" disabled={signupLoading} className="btn-primary w-full py-3.5 text-base mt-2 flex justify-center items-center gap-2">
            {signupLoading ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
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
      )}

    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function LoginPage() {
  const { language } = useAuthStore();
  const isUr = language === "ur";

  return (
    <div className="min-h-screen flex">
      {/* ── Left: Brand Panel ── */}
      <div
        className={cn("hidden lg:flex lg:w-[45%] xl:w-[42%] relative flex-col justify-between p-12 overflow-hidden", isUr && "text-right order-2")}
        style={{ background: "linear-gradient(145deg, #062619 0%, #0F5C34 55%, #0D9488 100%)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <Link href="/" className={cn("relative z-10 flex items-center gap-3 group w-fit", isUr && "ml-auto flex-row-reverse")}>
          <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center group-hover:bg-white/25 transition-all">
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
          <h2 className={cn("text-4xl font-bold text-white leading-[1.2] mb-5", isUr && "font-urdu")}>
            {isUr ? "آپ کی صحت،" : "Your Health,"}<br />
            <span className="text-[#F59E0B]">{isUr ? "ہماری ترجیح" : "Our Priority"}</span>
          </h2>
          <p className={cn("text-white/70 text-base leading-relaxed mb-8", isUr && "font-urdu text-lg")}>
            {isUr 
              ? "پاکستان کے بہترین اور تصدیق شدہ ڈاکٹروں سے رابطہ کریں اور ضرورت کے وقت علاج حاصل کریں۔" 
              : "Connect with Pakistan's top-rated, verified doctors and get care when you need it."}
          </p>

          <div className="space-y-3">
            {[
              { icon: Shield,       text: isUr ? "500+ PMDC تصدیق شدہ ڈاکٹرز" : "500+ PMDC Verified Doctors" },
              { icon: CheckCircle2, text: isUr ? "لائیو شیڈول تک رسائی" : "Real-time Schedule Access" },
              { icon: Star,         text: isUr ? "12,000+ مریضوں کی 4.9/5 ریٹنگ" : "4.9/5 from 12,000+ Patients" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className={cn("flex items-center gap-3 text-white/80 text-sm", isUr && "flex-row-reverse font-urdu text-base")}>
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-3.5 h-3.5 text-[#F59E0B]" />
                </div>
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className={cn("relative z-10 text-white/40 text-xs", isUr && "font-urdu text-sm")}>
          © {new Date().getFullYear()} {isUr ? "ڈاکٹروقت۔ پاکستان میں صحت کی قابل اعتماد سہولت۔" : "DoctorWaqt. Trusted healthcare in Pakistan."}
        </p>
      </div>

      {/* ── Right: Form Panel ── */}
      <div className={cn("flex-1 flex items-center justify-center px-6 py-12 bg-[#F8FAFC] overflow-y-auto", isUr && "order-1")}>
        <div className="w-full max-w-md animate-fade-in-up">

          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Link href="/" className={cn("inline-flex items-center gap-2.5", isUr && "flex-row-reverse")}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow" style={{ background: "linear-gradient(135deg, #0F5C34, #1A7A48)" }}>
                <span className="text-white text-lg font-bold">D</span>
              </div>
              <span className="text-xl font-bold text-[#0F172A]">
                Doctor<span className="text-[#0F5C34]">Waqt</span>
              </span>
            </Link>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8" style={{ boxShadow: "0 4px 24px rgba(15,92,52,0.07)" }}>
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
              <AuthForms />
            </Suspense>
          </div>

          <p className={cn("mt-6 text-center text-xs text-[#94A3B8]", isUr && "font-urdu text-sm")}>
            {isUr ? "جاری رکھ کر، آپ ہماری " : "By continuing, you agree to our "}
            <Link href="/terms" className="underline hover:text-[#64748B]">
              {isUr ? "شرائط" : "Terms"}
            </Link>
            {isUr ? " اور " : " and "}
            <Link href="/privacy" className="underline hover:text-[#64748B]">
              {isUr ? "پرائیویسی پالیسی" : "Privacy Policy"}
            </Link>
            {isUr ? " سے اتفاق کرتے ہیں۔" : "."}
          </p>
        </div>
      </div>
    </div>
  );
}
