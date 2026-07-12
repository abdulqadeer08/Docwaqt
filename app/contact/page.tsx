"use client";

import { useState } from "react";
import { MapPin, Mail, Phone, Send } from "lucide-react";

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <div className="pt-[68px] min-h-screen bg-[#F8FAFC]">
      <section className="bg-gradient-to-br from-[#0F5C34] to-[#0A3E23] py-20 text-white relative overflow-hidden">
        <div className="container-custom relative z-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Contact Us</h1>
          <p className="text-xl max-w-2xl mx-auto text-white/80">
            Have questions? We're here to help. Reach out to our team anytime.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container-custom max-w-5xl">
          <div className="grid md:grid-cols-5 gap-10">
            {/* Contact Info */}
            <div className="md:col-span-2 space-y-6">
              <h2 className="text-2xl font-bold text-[#0F172A] mb-6">Get in Touch</h2>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-[#E2E8F0] flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-[#0F5C34]" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#0F172A] mb-1">Office Address</h3>
                  <p className="text-sm text-[#64748B]">Shahrah-e-Faisal, Karachi,<br />Pakistan 🇵🇰</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-[#E2E8F0] flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-[#0F5C34]" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#0F172A] mb-1">Email Us</h3>
                  <a href="mailto:info@doctorwaqt.pk" className="text-sm text-[#0F5C34] hover:underline">info@doctorwaqt.pk</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-[#E2E8F0] flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-[#0F5C34]" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#0F172A] mb-1">Call Us</h3>
                  <a href="tel:+923000000000" className="text-sm text-[#0F5C34] hover:underline">+92 300 000 0000</a>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="md:col-span-3 bg-white p-8 rounded-2xl shadow-sm border border-[#E2E8F0]">
              {submitted ? (
                <div className="text-center py-10 animate-fade-in">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Send className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#0F172A] mb-2">Message Sent!</h3>
                  <p className="text-[#64748B]">Thank you for reaching out. We will get back to you shortly.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-[#334155] mb-2">Your Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#0F5C34]/20 transition-all"
                      placeholder="Ahmed Ali"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#334155] mb-2">Email Address</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#0F5C34]/20 transition-all"
                      placeholder="you@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#334155] mb-2">Message</label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#0F5C34]/20 transition-all resize-none"
                      placeholder="How can we help you?"
                    ></textarea>
                  </div>
                  <button type="submit" className="btn-primary w-full py-3.5">
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
