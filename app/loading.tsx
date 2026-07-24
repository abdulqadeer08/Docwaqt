import { Stethoscope } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F8FAFC]/80 backdrop-blur-md">
      <div className="flex flex-col items-center gap-6 p-8 rounded-3xl bg-white/50 border border-white/20 shadow-2xl animate-fade-in">
        <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[#0F5C34] to-[#0D9488] shadow-lg shadow-primary/30">
          <Stethoscope className="w-10 h-10 text-white animate-pulse" />
          <div className="absolute inset-0 rounded-full border-4 border-white/30 animate-ping" style={{ animationDuration: '2s' }} />
        </div>
        <p className="text-sm font-semibold tracking-widest text-[#0F5C34] uppercase animate-pulse">
          Loading
        </p>
      </div>
    </div>
  );
}
