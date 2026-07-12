"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";

export function ShareDoctorButton({ doctorName }: { doctorName: string }) {
  const handleShare = async () => {
    const url = window.location.href;
    const title = `Check out Dr. ${doctorName} on DoctorWaqt`;

    if (navigator.share) {
      try {
        await navigator.share({
          title,
          url,
        });
      } catch (err) {
        // user canceled or unsupported
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("Profile link copied to clipboard!");
    }
  };

  return (
    <button
      onClick={handleShare}
      className="p-2 bg-white text-gray-600 hover:text-primary rounded-full shadow-sm hover:shadow-md transition-all border border-gray-100"
      title="Share Profile"
    >
      <Share2 className="w-5 h-5" />
    </button>
  );
}
