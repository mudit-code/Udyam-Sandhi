"use client";

import React, { useEffect } from "react";
import { motion } from "framer-motion";

export interface UdyamPipelineLoaderProps {
  /** Whether to show the text below the animation (true for first load, false for subsequent) */
  showText?: boolean;
  /** Whether the animation loops continuously */
  loop?: boolean;
  /** Speed of the animation loop in seconds */
  duration?: number;
  /** Callback fired when single-play animation completes */
  onComplete?: () => void;
  /** Whether component is in fullScreen overlay mode */
  fullScreen?: boolean;
  /** Background transparency */
  transparent?: boolean;
  /** Custom additional styling */
  className?: string;
}

export function UdyamPipelineLoader({
  showText = true,
  loop = false,
  duration,
  onComplete,
  fullScreen = true,
  transparent = false,
  className = "",
}: UdyamPipelineLoaderProps) {
  // Brand Colors matching the logo
  const brandTeal = "#4A6B74"; // Government
  const brandOrange = "#F49D4F"; // Startups
  const brandBg = "#F7F6F1"; // Canvas tone

  // Duration: 1.35s for continuous fluid loop, 1.65s for initial intro
  const animDuration = duration ?? (loop ? 1.35 : 1.65);

  // Scattered initial positions for competing startups
  const initialDots = [
    { x: 165, y: -22 },
    { x: 190, y: 18 },
    { x: 155, y: -34 },
    { x: 195, y: 30 },
    { x: 175, y: -4 },
  ];

  useEffect(() => {
    if (!loop && onComplete) {
      const timer = setTimeout(() => {
        onComplete();
      }, animDuration * 1000);
      return () => clearTimeout(timer);
    }
  }, [loop, onComplete, animDuration]);

  // Transition definition: smooth easeInOut for loops, fluid deceleration curve for single play
  const loopTransition = loop
    ? {
        duration: animDuration,
        ease: "easeInOut" as const,
        repeat: Infinity,
        repeatType: "loop" as const,
      }
    : {
        duration: 1.15,
        ease: [0.16, 1, 0.3, 1] as const,
      };

  const content = (
    <div className={`relative flex flex-col items-center justify-center select-none w-full max-w-md mx-auto ${className}`}>
      {/* Central Pipeline Track & Animation Stage (Centered flex container) */}
      <div className="relative w-[340px] sm:w-[420px] h-[140px] flex items-center justify-center overflow-visible">
        
        {/* Pipeline Track (Center Axis) */}
        <motion.div
          className="absolute h-[2px] rounded-full z-0"
          style={{ backgroundColor: brandTeal }}
          initial={{ width: loop ? 320 : 0, opacity: loop ? 0.22 : 0 }}
          animate={
            loop
              ? {
                  width: [280, 330, 280],
                  opacity: [0.18, 0.3, 0.18],
                }
              : {
                  width: [0, 320],
                  opacity: [0, 0.25],
                }
          }
          transition={
            loop
              ? { duration: animDuration * 1.8, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
          }
        />

        {/* Government Sphere (Teal) */}
        <motion.div
          className="absolute z-20 rounded-full mix-blend-multiply shadow-xs"
          style={{ backgroundColor: brandTeal }}
          initial={{
            width: 90,
            height: 90,
            x: loop ? -140 : -160,
            opacity: loop ? 0 : 0.6,
          }}
          animate={
            loop
              ? {
                  // Continuous velocity with zero flat dead spots
                  x: [-140, -85, -28, -26, -140],
                  scale: [0.92, 1, 1, 1.03, 0.92],
                  opacity: [0, 0.95, 0.95, 0, 0],
                }
              : {
                  x: [-160, -28],
                  scale: [0.95, 1],
                  opacity: [0.6, 0.95],
                }
          }
          transition={{
            ...loopTransition,
            times: loop ? [0, 0.22, 0.68, 0.88, 1] : undefined,
          }}
        />

        {/* Startups - Competing Orange Dots */}
        {initialDots.map((dot, i) => {
          const isWinner = i === 0;

          if (isWinner) {
            // Winning Dot: 16px scales smoothly to 90px (16 * 5.625 = 90)
            return (
              <motion.div
                key={`startup-winner-${i}`}
                className="absolute z-15 rounded-full"
                style={{ backgroundColor: brandOrange }}
                initial={{
                  width: 16,
                  height: 16,
                  x: loop ? 140 : dot.x,
                  y: 0,
                  opacity: 0,
                }}
                animate={
                  loop
                    ? {
                        // Continuous flow into convergence with zero freeze
                        x: [140, 75, 28, 26, 140],
                        y: [0, 0, 0, 0, 0],
                        scale: [1, 1.4, 5.625, 5.75, 1],
                        opacity: [0, 0.95, 0.95, 0, 0],
                      }
                    : {
                        x: [dot.x, 65, 28],
                        y: [0, 0, 0],
                        scale: [1, 1.6, 5.625],
                        opacity: [0.7, 1, 0.95],
                      }
                }
                transition={{
                  ...loopTransition,
                  times: loop ? [0, 0.22, 0.68, 0.88, 1] : [0, 0.35, 1],
                }}
              />
            );
          }

          // Competing Dots 1-4: Stream along track and dissolve into scanner
          return (
            <motion.div
              key={`startup-candidate-${i}`}
              className="absolute z-10 rounded-full"
              style={{ backgroundColor: brandOrange }}
              initial={{
                width: 13,
                height: 13,
                x: dot.x,
                y: dot.y,
                opacity: 0,
              }}
              animate={
                loop
                  ? {
                      x: [dot.x, 70, 20, 20, dot.x],
                      y: [dot.y, 0, 0, 0, dot.y],
                      scale: [1, 0.9, 0, 0, 1],
                      opacity: [0, 0.8, 0, 0, 0],
                    }
                  : {
                      x: [dot.x, 70, 20],
                      y: [dot.y, 0, 0],
                      scale: [1, 0.9, 0],
                      opacity: [0.85, 0.7, 0],
                    }
              }
              transition={
                loop
                  ? {
                      ...loopTransition,
                      times: [0, 0.18, 0.48, 0.88, 1],
                      delay: i * 0.02,
                    }
                  : {
                      duration: 0.7,
                      ease: "easeOut",
                      delay: i * 0.03,
                    }
              }
            />
          );
        })}

        {/* Scanning Evaluation Beam */}
        <motion.div
          className="absolute z-30 w-[3px] h-[48px] rounded-full"
          style={{ backgroundColor: brandTeal }}
          initial={{ x: 90, opacity: 0 }}
          animate={
            loop
              ? {
                  x: [90, 40, 20, 20, 90],
                  opacity: [0, 0.8, 0, 0, 0],
                }
              : {
                  x: [90, 30],
                  opacity: [0, 0.8, 0],
                }
          }
          transition={
            loop
              ? {
                  ...loopTransition,
                  times: [0, 0.22, 0.48, 0.88, 1],
                }
              : {
                  duration: 0.65,
                  ease: "easeInOut",
                  delay: 0.1,
                }
          }
        />
      </div>

      {/* Typography: Rendered directly below with natural flex spacing */}
      {showText && (
        <motion.div
          className="flex flex-col items-center justify-center text-center mt-3 pointer-events-none"
          initial={{ opacity: 0, y: 10 }}
          animate={{
            opacity: [0, 1],
            y: [10, 0],
          }}
          transition={{
            duration: 0.55,
            ease: "easeOut",
            delay: 0.45,
          }}
        >
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 leading-tight">
            Udyam Sandhi
          </h1>
          <p className="text-[11px] sm:text-xs font-bold text-stone-500 mt-1 uppercase tracking-widest leading-none">
            Procurement Pipeline
          </p>
        </motion.div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div
        className={`fixed inset-0 z-[99999] flex items-center justify-center overflow-hidden ${
          transparent ? "bg-white/95 dark:bg-slate-950/95 backdrop-blur-md" : ""
        }`}
        style={transparent ? undefined : { backgroundColor: brandBg }}
      >
        {content}
      </div>
    );
  }

  return content;
}

export default UdyamPipelineLoader;
