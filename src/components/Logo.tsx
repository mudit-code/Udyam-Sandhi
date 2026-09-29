import React from 'react';
import Image from 'next/image';

export function Logo({ withText = false, lightText = false, className = "w-10 h-10" }: { withText?: boolean, lightText?: boolean, className?: string }) {
  return (
    <div className="flex items-center gap-2.5 sm:gap-3">
      {/* Ultra Minimalist Connection Logo (Venn Diagram) */}
      <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
        <svg width="100%" height="100%" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full transform hover:scale-105 transition-transform">
          <circle cx="14" cy="20" r="10" fill="#F28832" fillOpacity="0.9" />
          <circle cx="26" cy="20" r="10" fill="#405C66" fillOpacity="0.9" />
        </svg>
      </div>

      {withText && (
        <div className="hidden sm:flex flex-col justify-center pt-0.5">
          <span className="text-[16px] sm:text-[18px] font-bold leading-none text-[#F28832] mb-0.5 tracking-wider">उद्यम संधि</span>
          <span className={`text-lg sm:text-xl font-extrabold leading-none tracking-tight ${lightText ? 'text-white' : 'text-[#405C66]'}`}>Udyam Sandhi</span>
        </div>
      )}
    </div>
  );
}
