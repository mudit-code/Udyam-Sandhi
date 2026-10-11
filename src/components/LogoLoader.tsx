'use client';

import React from 'react';

export interface LogoLoaderProps {
  /** Fullscreen overlay mode */
  fullScreen?: boolean;
  /** Size of the logo circles */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Animation style: 'merge' (default), 'orbit', or 'pulse' */
  variant?: 'merge' | 'orbit' | 'pulse';
  /** Whether to show the text "उद्यम संधि / Udyam Sandhi" */
  showText?: boolean;
  /** Custom status / loading message displayed underneath */
  message?: string;
  /** Whether to show the progress shimmer bar */
  showProgressBar?: boolean;
  /** Additional custom class */
  className?: string;
}

export function LogoLoader({
  fullScreen = false,
  size = 'md',
  variant = 'merge',
  showText = true,
  message,
  showProgressBar = true,
  className = '',
}: LogoLoaderProps) {
  // Dimensions map
  const sizeMap = {
    sm: { box: 48, r: 12, textHindi: 'text-xs', textEng: 'text-sm', gap: 'gap-0.5' },
    md: { box: 80, r: 20, textHindi: 'text-sm sm:text-base', textEng: 'text-lg sm:text-xl', gap: 'gap-1' },
    lg: { box: 110, r: 28, textHindi: 'text-lg sm:text-xl', textEng: 'text-2xl sm:text-3xl', gap: 'gap-1.5' },
    xl: { box: 150, r: 38, textHindi: 'text-xl sm:text-2xl', textEng: 'text-3xl sm:text-4xl', gap: 'gap-2' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  const content = (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      {/* Keyframe Styles */}
      <style>{`
        @keyframes udyam-glide-left {
          0%, 100% {
            transform: translateX(0px) scale(1);
          }
          50% {
            transform: translateX(5px) scale(1.05);
          }
        }
        @keyframes udyam-glide-right {
          0%, 100% {
            transform: translateX(0px) scale(1);
          }
          50% {
            transform: translateX(-5px) scale(1.05);
          }
        }
        @keyframes udyam-orbit {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        @keyframes udyam-breathe {
          0%, 100% {
            transform: scale(0.95);
            opacity: 0.9;
          }
          50% {
            transform: scale(1.05);
            opacity: 1;
          }
        }
        @keyframes udyam-glow {
          0%, 100% {
            opacity: 0.25;
            transform: scale(0.9);
          }
          50% {
            opacity: 0.7;
            transform: scale(1.2);
          }
        }
        @keyframes udyam-shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }
        @keyframes udyam-bar {
          0% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(35%);
          }
          100% {
            transform: translateX(200%);
          }
        }
        @keyframes udyam-dot {
          0%, 80%, 100% {
            transform: scale(0.6);
            opacity: 0.35;
          }
          40% {
            transform: scale(1.25);
            opacity: 1;
          }
        }
        .animate-udyam-glide-left {
          animation: udyam-glide-left 2s cubic-bezier(0.45, 0, 0.55, 1) infinite;
          transform-origin: center;
        }
        .animate-udyam-glide-right {
          animation: udyam-glide-right 2s cubic-bezier(0.45, 0, 0.55, 1) infinite;
          transform-origin: center;
        }
        .animate-udyam-orbit {
          animation: udyam-orbit 3s cubic-bezier(0.5, 0.2, 0.5, 0.8) infinite;
          transform-origin: center;
        }
        .animate-udyam-breathe {
          animation: udyam-breathe 2s ease-in-out infinite;
          transform-origin: center;
        }
        .animate-udyam-glow {
          animation: udyam-glow 2.5s ease-in-out infinite;
        }
        .animate-udyam-shimmer-text {
          background: linear-gradient(90deg, #405C66 0%, #405C66 35%, #F28832 50%, #405C66 65%, #405C66 100%);
          background-size: 200% 100%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: udyam-shimmer 2.8s ease-in-out infinite;
        }
        .animate-udyam-bar {
          animation: udyam-bar 1.6s cubic-bezier(0.65, 0, 0.35, 1) infinite;
        }
        .animate-udyam-dot-1 {
          animation: udyam-dot 1.4s ease-in-out 0s infinite;
        }
        .animate-udyam-dot-2 {
          animation: udyam-dot 1.4s ease-in-out 0.2s infinite;
        }
        .animate-udyam-dot-3 {
          animation: udyam-dot 1.4s ease-in-out 0.4s infinite;
        }
      `}</style>

      {/* Main Logo Container */}
      <div className="relative flex items-center justify-center">
        {/* Ambient Backlight Glow */}
        <div
          className="absolute rounded-full pointer-events-none animate-udyam-glow blur-xl"
          style={{
            width: currentSize.box * 1.4,
            height: currentSize.box * 1.4,
            background: 'radial-gradient(circle, rgba(242,136,50,0.35) 0%, rgba(64,92,102,0.2) 60%, transparent 80%)',
          }}
        />

        {/* Animated Venn Diagram Circles */}
        <div
          style={{ width: currentSize.box, height: currentSize.box }}
          className={`relative z-10 flex items-center justify-center ${
            variant === 'orbit' ? 'animate-udyam-orbit' : variant === 'pulse' ? 'animate-udyam-breathe' : ''
          }`}
        >
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 80 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible"
          >
            <defs>
              {/* Soft radial highlights */}
              <radialGradient id="udyamOrangeGrad" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#FFA654" />
                <stop offset="70%" stopColor="#F28832" />
                <stop offset="100%" stopColor="#DC6E19" />
              </radialGradient>
              <radialGradient id="udyamTealGrad" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#557B88" />
                <stop offset="70%" stopColor="#405C66" />
                <stop offset="100%" stopColor="#2E444C" />
              </radialGradient>
            </defs>

            {/* Left Circle: Orange (#F28832) - Startups & Innovators */}
            <g className={variant === 'merge' ? 'animate-udyam-glide-left' : ''}>
              <circle
                cx="30"
                cy="40"
                r="21"
                fill="url(#udyamOrangeGrad)"
                fillOpacity="0.94"
              />
            </g>

            {/* Right Circle: Teal (#405C66) - Government Scale */}
            <g className={variant === 'merge' ? 'animate-udyam-glide-right' : ''}>
              <circle
                cx="50"
                cy="40"
                r="21"
                fill="url(#udyamTealGrad)"
                fillOpacity="0.88"
                style={{ mixBlendMode: 'multiply' }}
              />
            </g>

            {/* Intersection Accent Spark */}
            <circle
              cx="40"
              cy="40"
              r="6"
              fill="#FFFFFF"
              fillOpacity="0.25"
              className="animate-udyam-breathe"
            />
          </svg>
        </div>
      </div>

      {/* Typography Section */}
      {showText && (
        <div className={`flex flex-col items-center justify-center text-center mt-3 ${currentSize.gap}`}>
          {/* Hindi Title */}
          <span
            className={`${currentSize.textHindi} font-bold leading-none text-[#F28832] tracking-wider`}
          >
            उद्यम संधि
          </span>

          {/* English Title with subtle shimmer */}
          <span
            className={`${currentSize.textEng} font-extrabold leading-none tracking-tight animate-udyam-shimmer-text`}
          >
            Udyam Sandhi
          </span>
        </div>
      )}

      {/* Progress Bar & Status Dots */}
      {(showProgressBar || message) && (
        <div className="flex flex-col items-center mt-3.5 w-40 sm:w-48">
          {showProgressBar && (
            <div className="w-full h-1 bg-slate-200/80 dark:bg-slate-700/60 rounded-full overflow-hidden relative shadow-inner">
              <div
                className="absolute inset-y-0 w-20 rounded-full animate-udyam-bar"
                style={{
                  background: 'linear-gradient(90deg, #F28832 0%, #405C66 100%)',
                }}
              />
            </div>
          )}

          {/* Status Message or Animated Dots */}
          <div className="flex items-center justify-center gap-1.5 mt-2">
            {message ? (
              <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                {message}
              </span>
            ) : (
              <div className="flex items-center gap-1.5 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F28832] animate-udyam-dot-1" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#99724C] animate-udyam-dot-2" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#405C66] animate-udyam-dot-3" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/90 dark:bg-slate-950/90 backdrop-blur-md transition-all duration-300">
        {content}
      </div>
    );
  }

  return content;
}

export default LogoLoader;
