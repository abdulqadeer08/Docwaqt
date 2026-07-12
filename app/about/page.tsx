import type { Metadata } from "next";
import { CheckCircle2, Heart, Shield, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | DoctorWaqt",
  description: "Learn more about DoctorWaqt, Pakistan's leading healthcare scheduling platform.",
};

export default function AboutPage() {
  return (
    <div className="pt-[68px] min-h-screen bg-[#F8FAFC]">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0F5C34] to-[#0A3E23] py-20 text-white relative overflow-hidden">
        <div className="container-custom relative z-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">About DoctorWaqt</h1>
          <p className="text-xl max-w-2xl mx-auto text-white/80">
            Connecting patients with the right doctors at the right time, across Pakistan.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-up">
              <h2 className="text-3xl font-bold text-[#0F172A] mb-6">Our Mission</h2>
              <p className="text-[#64748B] mb-6 leading-relaxed">
                At DoctorWaqt, our mission is simple: to make healthcare accessible and convenient for everyone in Pakistan. We believe that finding a verified doctor and booking an appointment shouldn't be a hassle.
              </p>
              <p className="text-[#64748B] leading-relaxed">
                With real-time availability, patient reviews, and AI-powered assistance, we are bridging the gap between healthcare providers and patients.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#E2E8F0] text-center animate-fade-in-up-delay-1">
                <Users className="w-8 h-8 text-[#0F5C34] mx-auto mb-3" />
                <h3 className="font-bold text-[#0F172A] text-2xl">50,000+</h3>
                <p className="text-sm text-[#64748B] mt-1">Happy Patients</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#E2E8F0] text-center animate-fade-in-up-delay-2">
                <Shield className="w-8 h-8 text-[#0F5C34] mx-auto mb-3" />
                <h3 className="font-bold text-[#0F172A] text-2xl">500+</h3>
                <p className="text-sm text-[#64748B] mt-1">Verified Doctors</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#E2E8F0] text-center animate-fade-in-up-delay-3">
                <CheckCircle2 className="w-8 h-8 text-[#0F5C34] mx-auto mb-3" />
                <h3 className="font-bold text-[#0F172A] text-2xl">10+</h3>
                <p className="text-sm text-[#64748B] mt-1">Cities</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#E2E8F0] text-center animate-fade-in-up-delay-4">
                <Heart className="w-8 h-8 text-[#0F5C34] mx-auto mb-3" />
                <h3 className="font-bold text-[#0F172A] text-2xl">24/7</h3>
                <p className="text-sm text-[#64748B] mt-1">Support</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
