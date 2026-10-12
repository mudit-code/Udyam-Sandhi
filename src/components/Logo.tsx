import React from 'react';

export function Logo({ 
  withText = false, 
  withEnglish = true,
  lightText = false, 
  className = "w-10 h-10" 
}: { 
  withText?: boolean; 
  withEnglish?: boolean;
  lightText?: boolean; 
  className?: string;
}) {
  return (
    <div className="flex items-center gap-2 sm:gap-2.5">
      {/* Ultra Minimalist Connection Logo (Venn Diagram) */}
      <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
        <svg width="100%" height="100%" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full transform hover:scale-105 transition-transform">
          <circle cx="14" cy="20" r="10" fill="#F28832" fillOpacity="0.9" />
          <circle cx="26" cy="20" r="10" fill="#405C66" fillOpacity="0.9" />
        </svg>
      </div>

      {withText && (
        withEnglish ? (
          <div className="flex flex-col justify-center pt-0.5">
            <span className="text-[15px] sm:text-[17px] font-bold leading-none text-[#F28832] mb-0.5 tracking-wider select-none">
              उद्यम संधि
            </span>
            <span className={`text-base sm:text-lg font-extrabold leading-none tracking-tight select-none ${lightText ? 'text-white' : 'text-[#405C66]'}`}>
              Udyam Sandhi
            </span>
          </div>
        ) : (
          <span className="text-[17px] sm:text-[18px] font-extrabold text-[#F28832] tracking-wide whitespace-nowrap select-none leading-none">
            उद्यम संधि
          </span>
        )
      )}
    </div>
  );
}
