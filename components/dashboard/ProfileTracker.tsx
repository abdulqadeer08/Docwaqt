"use client";
import { useEffect } from "react";

export function ProfileTracker({ doctorId }: { doctorId: string }) {
  useEffect(() => {
    // Fire and forget
    fetch("/api/track/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ doctor_id: doctorId }),
    }).catch(console.error);
  }, [doctorId]);

  return null;
}
