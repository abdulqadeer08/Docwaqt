import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | DoctorWaqt",
  description: "Privacy Policy for DoctorWaqt",
};

export default function PrivacyPage() {
  return (
    <div className="pt-[68px] min-h-screen bg-white">
      <div className="container-custom max-w-4xl py-16">
        <h1 className="text-4xl font-bold text-[#0F172A] mb-8">Privacy Policy</h1>
        <div className="prose prose-slate max-w-none text-[#334155] space-y-6">
          <p><strong>Last Updated:</strong> July 2026</p>
          
          <p>
            At DoctorWaqt ("we", "our", or "us"), we are committed to protecting your privacy. This Privacy Policy explains how your personal information is collected, used, and disclosed by DoctorWaqt.
          </p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">1. Information We Collect</h2>
          <p>
            We collect information from you when you register on our site, place an order, subscribe to our newsletter, respond to a survey, or fill out a form. 
            When registering on our site, as appropriate, you may be asked to enter your: name, e-mail address, mailing address, phone number, or professional credentials (for doctors).
          </p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">2. How We Use Your Information</h2>
          <p>Any of the information we collect from you may be used in one of the following ways:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>To personalize your experience (your information helps us to better respond to your individual needs)</li>
            <li>To improve our website (we continually strive to improve our website offerings based on the information and feedback we receive from you)</li>
            <li>To improve customer service (your information helps us to more effectively respond to your customer service requests and support needs)</li>
            <li>To send periodic emails</li>
          </ul>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">3. How We Protect Your Information</h2>
          <p>
            We implement a variety of security measures to maintain the safety of your personal information when you enter, submit, or access your personal information.
          </p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">4. Do We Disclose Any Information to Outside Parties?</h2>
          <p>
            We do not sell, trade, or otherwise transfer to outside parties your personally identifiable information. This does not include trusted third parties who assist us in operating our website, conducting our business, or servicing you, so long as those parties agree to keep this information confidential.
          </p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">5. Your Consent</h2>
          <p>By using our site, you consent to our websites privacy policy.</p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">6. Changes to our Privacy Policy</h2>
          <p>If we decide to change our privacy policy, we will post those changes on this page.</p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">7. Contacting Us</h2>
          <p>
            If there are any questions regarding this privacy policy you may contact us using the information below:
            <br />
            info@doctorwaqt.pk
          </p>
        </div>
      </div>
    </div>
  );
}
