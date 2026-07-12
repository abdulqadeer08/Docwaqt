"use client";

import { Phone, Copy } from "lucide-react";
import { toast } from "sonner";

export function CopyPhoneButton({ phone }: { phone: string }) {
  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    await navigator.clipboard.writeText(phone);
    toast.success("Phone number copied!");
  };

  return (
    <div className="flex items-center gap-1.5 mt-1 group cursor-pointer w-fit" onClick={handleCopy}>
      <Phone className="w-4 h-4 flex-shrink-0 text-gray-400 group-hover:text-primary transition-colors" />
      <span className="text-gray-500 group-hover:text-primary transition-colors">{phone}</span>
      <Copy className="w-3.5 h-3.5 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
}
