"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

interface DemoFillButtonProps {
  onFill: (variantIndex: number) => void;
  className?: string;
  label?: string;
}

export function DemoFillButton({
  onFill,
  className = "",
  label = "Demo fill",
}: DemoFillButtonProps) {
  // Check if DEMO_MODE is on (default true if env not set to "false")
  const isDemoMode =
    process.env.NEXT_PUBLIC_DEMO_MODE !== "false" &&
    process.env.NEXT_PUBLIC_DEMO_MODE !== undefined
      ? process.env.NEXT_PUBLIC_DEMO_MODE === "true"
      : true; // Default true as per specification

  const [clickCount, setClickCount] = useState(0);

  if (!isDemoMode) {
    return null;
  }

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const currentVariant = clickCount % 3;
    onFill(currentVariant);
    setClickCount((prev) => prev + 1);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={`Cycle demo inputs (Variant ${(clickCount % 3) + 1} of 3)`}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs border bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100 hover:border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-400/30 ${className}`}
    >
      <Sparkles size={13} className="text-orange-600 shrink-0" />
      <span>{label}</span>
    </button>
  );
}
