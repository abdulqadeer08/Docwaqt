import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | DoctorWaqt",
  description: "Terms of Service for DoctorWaqt",
};

export default function TermsPage() {
  return (
    <div className="pt-[68px] min-h-screen bg-white">
      <div className="container-custom max-w-4xl py-16">
        <h1 className="text-4xl font-bold text-[#0F172A] mb-8">Terms of Service</h1>
        <div className="prose prose-slate max-w-none text-[#334155] space-y-6">
          <p><strong>Last Updated:</strong> July 2026</p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">1. Terms</h2>
          <p>
            By accessing the website at DoctorWaqt, you are agreeing to be bound by these terms of service, all applicable laws and regulations, and agree that you are responsible for compliance with any applicable local laws. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
          </p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">2. Use License</h2>
          <p>
            Permission is granted to temporarily download one copy of the materials (information or software) on DoctorWaqt's website for personal, non-commercial transitory viewing only.
          </p>
          <p>
            This license shall automatically terminate if you violate any of these restrictions and may be terminated by DoctorWaqt at any time.
          </p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">3. Disclaimer</h2>
          <p>
            The materials on DoctorWaqt's website are provided on an 'as is' basis. DoctorWaqt makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
          </p>
          <p>
            DoctorWaqt does not warrant or make any representations concerning the accuracy, likely results, or reliability of the use of the materials on its website or otherwise relating to such materials or on any sites linked to this site.
          </p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">4. Limitations</h2>
          <p>
            In no event shall DoctorWaqt or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on DoctorWaqt's website.
          </p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">5. Accuracy of materials</h2>
          <p>
            The materials appearing on DoctorWaqt's website could include technical, typographical, or photographic errors. DoctorWaqt does not warrant that any of the materials on its website are accurate, complete or current. DoctorWaqt may make changes to the materials contained on its website at any time without notice.
          </p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">6. Links</h2>
          <p>
            DoctorWaqt has not reviewed all of the sites linked to its website and is not responsible for the contents of any such linked site. The inclusion of any link does not imply endorsement by DoctorWaqt of the site. Use of any such linked website is at the user's own risk.
          </p>

          <h2 className="text-2xl font-bold text-[#0F172A] mt-8 mb-4">7. Modifications</h2>
          <p>
            DoctorWaqt may revise these terms of service for its website at any time without notice. By using this website you are agreeing to be bound by the then current version of these terms of service.
          </p>
        </div>
      </div>
    </div>
  );
}
