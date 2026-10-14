"use client";

import { useState } from "react";
import { Sparkles, Loader2, ArrowRight } from "lucide-react";
import { fastTrackLonglistAction } from "@/app/actions/demo";
import { useRouter } from "next/navigation";

interface FastTrackLonglistButtonProps {
  challengeId: string;
  className?: string;
  disabled?: boolean;
}

export function FastTrackLonglistButton({ challengeId, className = "", disabled = false }: FastTrackLonglistButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const isDemoMode =
    process.env.NEXT_PUBLIC_DEMO_MODE !== "false" &&
    process.env.NEXT_PUBLIC_DEMO_MODE !== undefined;

  if (!isDemoMode) return null;

  const handleFastTrack = async () => {
    if (disabled) return;
    setLoading(true);
    try {
      await fastTrackLonglistAction(challengeId);
      router.refresh();
    } catch (err: any) {
      console.error("Fast track failed", err);
      alert(err.message || "Failed to fast-track longlist");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleFastTrack}
      disabled={loading || disabled}
      className={`inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#10334A] hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs disabled:opacity-50 cursor-pointer ${className}`}
      title={disabled ? "Fast-track disabled: Stage 2 has already started" : "Automatically completes eligibility reviews and confirms longlist for demo testing"}
    >
      {loading ? (
        <Loader2 size={14} className="animate-spin text-orange-400" />
      ) : (
        <Sparkles size={14} className="text-orange-400" />
      )}
      <span>Fast-Track to Evaluations (Demo)</span>
      <ArrowRight size={13} className="text-orange-400" />
    </button>
  );
}
